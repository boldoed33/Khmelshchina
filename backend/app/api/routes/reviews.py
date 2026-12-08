from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Review, Beer, User
from app.schemas.schemas import ReviewCreate, ReviewOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.get("/{beer_id}", response_model=List[ReviewOut])
async def get_beer_reviews(beer_id: int, db: AsyncSession = Depends(get_db)):
    stmt = (
        select(Review)
        .options(selectinload(Review.user))
        .where(Review.beer_id == beer_id)
        .order_by(Review.created_at.desc())
    )
    res = await db.execute(stmt)
    reviews = res.scalars().all()
    return [
        ReviewOut(
            id=r.id,
            user_id=r.user_id,
            username=r.user.username,
            beer_id=r.beer_id,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
        )
        for r in reviews
    ]


@router.post("/{beer_id}", response_model=ReviewOut)
async def add_review(
    beer_id: int,
    review_in: ReviewCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    beer_res = await db.execute(select(Beer).where(Beer.id == beer_id))
    if not beer_res.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Сорт пива не найден")

    new_review = Review(
        user_id=current_user.id,
        beer_id=beer_id,
        rating=review_in.rating,
        comment=review_in.comment,
    )
    db.add(new_review)
    await db.commit()
    await db.refresh(new_review)

    return ReviewOut(
        id=new_review.id,
        user_id=current_user.id,
        username=current_user.username,
        beer_id=new_review.beer_id,
        rating=new_review.rating,
        comment=new_review.comment,
        created_at=new_review.created_at,
    )
