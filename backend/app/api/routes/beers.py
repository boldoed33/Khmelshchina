from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Beer, BeerSeries, Review, User
from app.schemas.schemas import BeerOut, BeerCreate, BeerUpdate
from app.api.deps import get_current_admin

router = APIRouter(prefix="/beers", tags=["Beers"])


async def _attach_ratings(db: AsyncSession, beers: List[Beer]) -> List[BeerOut]:
    if not beers:
        return []
    beer_ids = [b.id for b in beers]
    stmt = (
        select(
            Review.beer_id,
            func.avg(Review.rating).label("avg_rating"),
            func.count(Review.id).label("reviews_count"),
        )
        .where(Review.beer_id.in_(beer_ids))
        .group_by(Review.beer_id)
    )
    res = await db.execute(stmt)
    stats = {row.beer_id: (round(float(row.avg_rating), 1), row.reviews_count) for row in res}

    output = []
    for b in beers:
        avg_r, cnt = stats.get(b.id, (0.0, 0))
        beer_dict = BeerOut.model_validate(b).model_dump()
        beer_dict["avg_rating"] = avg_r
        beer_dict["reviews_count"] = cnt
        output.append(BeerOut(**beer_dict))
    return output


@router.get("", response_model=List[BeerOut])
async def get_beers(
    series: Optional[BeerSeries] = None,
    min_abv: Optional[float] = Query(None, ge=0),
    max_abv: Optional[float] = Query(None, le=30),
    max_ibu: Optional[int] = Query(None, ge=0),
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(Beer).where(Beer.is_available == True)  # noqa: E712
    if series:
        query = query.where(Beer.series == series)
    if min_abv is not None:
        query = query.where(Beer.abv >= min_abv)
    if max_abv is not None:
        query = query.where(Beer.abv <= max_abv)
    if max_ibu is not None:
        query = query.where(Beer.ibu <= max_ibu)
    if search:
        query = query.where(Beer.name.ilike(f"%{search}%") | Beer.style.ilike(f"%{search}%"))

    query = query.order_by(Beer.id)
    result = await db.execute(query)
    beers = list(result.scalars().all())
    return await _attach_ratings(db, beers)


@router.get("/{slug}", response_model=BeerOut)
async def get_beer_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Beer).where(Beer.slug == slug))
    beer = result.scalar_one_or_none()
    if not beer:
        raise HTTPException(status_code=404, detail="Сорт не найден в базе")
    enriched = await _attach_ratings(db, [beer])
    return enriched[0]


@router.post("", response_model=BeerOut)
async def create_beer(
    beer_in: BeerCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    new_beer = Beer(**beer_in.model_dump())
    db.add(new_beer)
    await db.commit()
    await db.refresh(new_beer)
    return BeerOut.model_validate(new_beer)


@router.patch("/{beer_id}", response_model=BeerOut)
async def update_beer(
    beer_id: int,
    beer_in: BeerUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    result = await db.execute(select(Beer).where(Beer.id == beer_id))
    beer = result.scalar_one_or_none()
    if not beer:
        raise HTTPException(status_code=404, detail="Сорт не найден")

    for field, value in beer_in.model_dump(exclude_unset=True).items():
        setattr(beer, field, value)

    await db.commit()
    await db.refresh(beer)
    enriched = await _attach_ratings(db, [beer])
    return enriched[0]
