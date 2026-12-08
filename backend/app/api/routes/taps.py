from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Tap, TapStatus, User
from app.api.deps import get_current_admin

router = APIRouter(prefix="/taps", tags=["Taps"])


class TapPatchIn(BaseModel):
    status: Optional[str] = None
    remaining_volume_l: Optional[float] = None
    refill: Optional[bool] = None


def _parse_tap_status(raw: str) -> TapStatus:
    clean = raw.strip().lower()
    for member in TapStatus:
        if member.value.lower() == clean or member.name.lower() == clean:
            return member
    raise HTTPException(status_code=400, detail=f"Неизвестный статус крана: {raw}")


@router.get("")
@router.get("/", include_in_schema=False)
async def get_taps(db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Tap).options(selectinload(Tap.beer)).order_by(Tap.tap_number)
    )
    taps = res.scalars().all()
    return [
        {
            "id": t.id,
            "tap_number": t.tap_number,
            "beer_id": t.beer_id,
            "beer": t.beer,
            "status": (
                t.status.value if hasattr(t.status, "value") else str(t.status)
            ).lower(),
            "remaining_volume_l": t.remaining_volume_l,
            "total_volume_l": t.total_volume_l,
            "temperature_c": t.temperature_c,
        }
        for t in taps
    ]


@router.patch("/{tap_number}")
async def update_tap(
    tap_number: int,
    payload: TapPatchIn,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    res = await db.execute(
        select(Tap).options(selectinload(Tap.beer)).where(Tap.tap_number == tap_number)
    )
    tap = res.scalar_one_or_none()
    if not tap:
        raise HTTPException(status_code=404, detail="Кран не найден")

    if payload.refill:
        tap.remaining_volume_l = tap.total_volume_l
        tap.status = _parse_tap_status("online")

    if payload.remaining_volume_l is not None:
        tap.remaining_volume_l = max(
            0.0, min(tap.total_volume_l, payload.remaining_volume_l)
        )

    if payload.status is not None:
        tap.status = _parse_tap_status(payload.status)

    await db.commit()
    await db.refresh(tap)
    return {
        "id": tap.id,
        "tap_number": tap.tap_number,
        "beer_id": tap.beer_id,
        "status": (
            tap.status.value if hasattr(tap.status, "value") else str(tap.status)
        ).lower(),
        "remaining_volume_l": tap.remaining_volume_l,
        "total_volume_l": tap.total_volume_l,
        "temperature_c": tap.temperature_c,
    }
