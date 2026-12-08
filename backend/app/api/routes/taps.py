from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Tap, User
from app.schemas.schemas import TapOut, TapUpdate
from app.api.deps import get_current_admin

router = APIRouter(prefix="/taps", tags=["Taps Telemetry"])


@router.get("", response_model=List[TapOut])
async def get_taps(db: AsyncSession = Depends(get_db)):
    stmt = select(Tap).options(selectinload(Tap.beer)).order_by(Tap.tap_number)
    result = await db.execute(stmt)
    return list(result.scalars().all())


@router.patch("/{tap_number}", response_model=TapOut)
async def update_tap(
    tap_number: int,
    tap_in: TapUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    stmt = select(Tap).options(selectinload(Tap.beer)).where(Tap.tap_number == tap_number)
    result = await db.execute(stmt)
    tap = result.scalar_one_or_none()
    if not tap:
        raise HTTPException(status_code=404, detail="Кран не найден")

    for field, value in tap_in.model_dump(exclude_unset=True).items():
        setattr(tap, field, value)

    await db.commit()
    await db.refresh(tap)
    stmt = select(Tap).options(selectinload(Tap.beer)).where(Tap.tap_number == tap_number)
    result = await db.execute(stmt)
    return result.scalar_one()
