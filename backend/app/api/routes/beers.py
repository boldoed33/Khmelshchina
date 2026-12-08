from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Beer, Review, User, BeerSeries
from app.api.deps import get_current_admin, get_current_user

router = APIRouter(prefix="/beers", tags=["Beers"])


class BeerCreateIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    slug: str = Field(..., min_length=2, max_length=100)
    series: str
    style: str
    abv: float
    ibu: int
    og: float
    price_per_liter: int
    description: str
    stock_liters: float = 100.0


class ReviewIn(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=1, max_length=1000)


def _parse_series(raw: str) -> BeerSeries:
    clean = raw.strip().lower()
    for member in BeerSeries:
        if member.value.lower() == clean or member.name.lower() == clean:
            return member
    raise HTTPException(status_code=400, detail=f"Неизвестная серия: {raw}")


@router.get("")
@router.get("/", include_in_schema=False)
async def get_beers(db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Beer).options(selectinload(Beer.reviews)).order_by(Beer.id)
    )
    beers = res.scalars().all()
    out = []
    for b in beers:
        rev_count = len(b.reviews) if b.reviews else 0
        avg_rat = (
            round(sum(r.rating for r in b.reviews) / rev_count, 1)
            if rev_count > 0
            else 0.0
        )
        out.append(
            {
                "id": b.id,
                "name": b.name,
                "slug": b.slug,
                "series": (
                    b.series.value if hasattr(b.series, "value") else str(b.series)
                ).upper(),
                "style": b.style,
                "abv": b.abv,
                "ibu": b.ibu,
                "og": b.og,
                "price_per_liter": b.price_per_liter,
                "description": b.description,
                "avg_rating": avg_rat,
                "reviews_count": rev_count,
            }
        )
    return out


@router.post("")
@router.post("/", include_in_schema=False)
async def create_beer(
    payload: BeerCreateIn,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    new_beer = Beer(
        name=payload.name,
        slug=payload.slug,
        series=_parse_series(payload.series),
        style=payload.style,
        abv=payload.abv,
        ibu=payload.ibu,
        og=payload.og,
        price_per_liter=payload.price_per_liter,
        description=payload.description,
    )
    db.add(new_beer)
    await db.commit()
    await db.refresh(new_beer)
    return {"id": new_beer.id, "name": new_beer.name}


@router.get("/{beer_id}/reviews")
async def get_beer_reviews(beer_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Review)
        .options(selectinload(Review.user))
        .where(Review.beer_id == beer_id)
        .order_by(Review.created_at.desc())
    )
    reviews = res.scalars().all()
    return [
        {
            "id": r.id,
            "beer_id": r.beer_id,
            "user_id": r.user_id,
            "username": r.user.username if r.user else "Дегустатор",
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in reviews
    ]


@router.post("/{beer_id}/reviews")
async def create_beer_review(
    beer_id: int,
    payload: ReviewIn,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    beer_res = await db.execute(select(Beer).where(Beer.id == beer_id))
    if not beer_res.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Сорт не найден")

    review = Review(
        beer_id=beer_id,
        user_id=current_user.id,
        rating=payload.rating,
        comment=payload.comment.strip(),
    )
    db.add(review)
    await db.commit()
    await db.refresh(review)
    return {
        "id": review.id,
        "beer_id": review.beer_id,
        "user_id": review.user_id,
        "username": current_user.username,
        "rating": review.rating,
        "comment": review.comment,
        "created_at": review.created_at.isoformat() if review.created_at else None,
    }
