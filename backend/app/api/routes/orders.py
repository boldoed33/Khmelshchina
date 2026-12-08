import random
import string
import traceback
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Order, OrderItem, Beer, User, Tap, OrderStatus
from app.schemas.schemas import OrderCreate
from app.api.deps import get_current_user_optional, get_current_user, get_current_admin

router = APIRouter(prefix="/orders", tags=["Orders"])


class StatusIn(BaseModel):
    status: str


def _generate_order_code() -> str:
    digits = "".join(random.choices(string.digits, k=4))
    return f"KHM-{digits}"


def _parse_status(raw: str) -> OrderStatus:
    clean = raw.strip().lower()
    for member in OrderStatus:
        if member.value.lower() == clean or member.name.lower() == clean:
            return member
    return list(OrderStatus)[0]


def _serialize_order(order: Order) -> dict:
    status_str = (
        order.status.value if hasattr(order.status, "value") else str(order.status)
    ).lower()
    return {
        "id": order.id,
        "order_code": order.order_code,
        "customer_name": order.customer_name,
        "customer_phone": order.customer_phone,
        "pickup_time": order.pickup_time,
        "status": status_str,
        "total_price": order.total_price,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "items": [
            {
                "id": item.id,
                "beer_id": item.beer_id,
                "beer_name": item.beer.name if item.beer else "Релиз",
                "beer_series": (
                    item.beer.series.value
                    if hasattr(item.beer.series, "value")
                    else str(item.beer.series)
                ).upper()
                if item.beer
                else "RTX",
                "volume_l": item.volume_l,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
            }
            for item in order.items
        ],
    }


@router.post("")
@router.post("/", include_in_schema=False)
async def create_order(
    payload: OrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    try:
        total_bottles = sum(i.quantity for i in payload.items)
        raw_total = 0
        order_items = []

        for item in payload.items:
            res = await db.execute(select(Beer).where(Beer.id == item.beer_id))
            beer = res.scalar_one_or_none()
            if not beer:
                raise HTTPException(
                    status_code=404, detail=f"Сорт с ID {item.beer_id} не найден"
                )

            needed_liters = round(item.volume_l * item.quantity, 2)
            tap_res = await db.execute(select(Tap).where(Tap.beer_id == beer.id))
            tap = tap_res.scalar_one_or_none()
            if tap:
                tap.remaining_volume_l = max(
                    0.0, round(tap.remaining_volume_l - needed_liters, 2)
                )

            unit_price = round(beer.price_per_liter * item.volume_l)
            raw_total += unit_price * item.quantity

            order_items.append(
                OrderItem(
                    beer_id=beer.id,
                    volume_l=item.volume_l,
                    quantity=item.quantity,
                    unit_price=unit_price,
                )
            )

        final_total = round(raw_total * 0.9) if total_bottles >= 4 else raw_total

        new_order = Order(
            order_code=_generate_order_code(),
            user_id=current_user.id if current_user else None,
            customer_name=payload.customer_name,
            customer_phone=payload.customer_phone,
            pickup_time=payload.pickup_time,
            status=_parse_status("pending"),
            total_price=final_total,
        )
        new_order.items = order_items
        db.add(new_order)

        if current_user:
            bonus_earned = max(10, round(final_total * 0.05))
            current_user.bonus_points += bonus_earned

        await db.commit()

        refreshed = await db.execute(
            select(Order)
            .options(selectinload(Order.items).selectinload(OrderItem.beer))
            .where(Order.id == new_order.id)
        )
        return _serialize_order(refreshed.scalar_one())
    except HTTPException:
        raise
    except Exception as exc:
        await db.rollback()
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=f"Ошибка оформления: {exc}")


@router.get("/my")
async def get_my_orders(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    res = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.beer))
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    return [_serialize_order(o) for o in res.scalars().all()]


@router.get("/all")
async def get_all_orders(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    res = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.beer))
        .order_by(Order.created_at.desc())
    )
    return [_serialize_order(o) for o in res.scalars().all()]


@router.patch("/{order_id}/status")
async def update_order_status(
    order_id: int,
    payload: StatusIn,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    res = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.beer))
        .where(Order.id == order_id)
    )
    order = res.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден")

    order.status = _parse_status(payload.status)
    await db.commit()

    refreshed = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.beer))
        .where(Order.id == order_id)
    )
    return _serialize_order(refreshed.scalar_one())
