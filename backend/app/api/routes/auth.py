from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import get_password_hash, verify_password, create_access_token
from app.models.models import User
from app.schemas.schemas import UserCreate, UserLogin, UserOut, Token
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=Token)
async def register(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(
        select(User).where(
            (User.username == user_in.username) | (User.email == user_in.email)
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=400,
            detail="Пользователь с таким логином или email уже существует",
        )

    new_user = User(
        username=user_in.username,
        email=user_in.email,
        password_hash=get_password_hash(user_in.password),
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    token = create_access_token({"sub": new_user.username})
    return Token(access_token=token, user=UserOut.model_validate(new_user))


@router.post("/login", response_model=Token)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.username == credentials.username))
    user = result.scalar_one_or_none()
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный логин или пароль",
        )

    token = create_access_token({"sub": user.username})
    return Token(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


from pydantic import BaseModel, Field


import random
from pydantic import BaseModel, Field


class SpinRequest(BaseModel):
    bet: int = Field(..., ge=10, le=100)


SLOT_SYMBOLS = [
    {"id": "HOP", "label": "ХМЕЛЬ", "mult3": 2, "mult4": 5, "mult5": 15, "weight": 35},
    {"id": "MUG", "label": "ПИНТА", "mult3": 3, "mult4": 8, "mult5": 20, "weight": 28},
    {"id": "FAN", "label": "КУЛЕР", "mult3": 4, "mult4": 10, "mult5": 25, "weight": 18},
    {"id": "DLSS", "label": "DLSS", "mult3": 5, "mult4": 15, "mult5": 40, "weight": 12},
    {
        "id": "RTX",
        "label": "RTX 4090",
        "mult3": 10,
        "mult4": 30,
        "mult5": 100,
        "weight": 7,
    },
]


@router.post("/spin")
async def spin_slots(
    data: SpinRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.bonus_points < data.bet:
        raise HTTPException(
            status_code=400, detail="Недостаточно Хмель-коинов для ставки"
        )

    weights = [s["weight"] for s in SLOT_SYMBOLS]
    grid = [random.choices(SLOT_SYMBOLS, weights=weights, k=5) for _ in range(3)]

    lines = [
        [(0, 0), (0, 1), (0, 2), (0, 3), (0, 4)],
        [(1, 0), (1, 1), (1, 2), (1, 3), (1, 4)],
        [(2, 0), (2, 1), (2, 2), (2, 3), (2, 4)],
        [(0, 0), (1, 1), (2, 2), (1, 3), (0, 4)],
        [(2, 0), (1, 1), (0, 2), (1, 3), (2, 4)],
    ]

    total_win = 0
    win_cells = []
    big_win = False

    for line in lines:
        first_sym = grid[line[0][0]][line[0][1]]
        match_count = 1
        for i in range(1, len(line)):
            r, c = line[i]
            if grid[r][c]["id"] == first_sym["id"]:
                match_count += 1
            else:
                break

        if match_count >= 3:
            mult = (
                first_sym["mult3"]
                if match_count == 3
                else first_sym["mult4"]
                if match_count == 4
                else first_sym["mult5"]
            )
            total_win += data.bet * mult
            if match_count >= 4 or first_sym["id"] == "RTX":
                big_win = True
            for i in range(match_count):
                win_cells.append(f"{line[i][0]}-{line[i][1]}")

    current_user.bonus_points = current_user.bonus_points - data.bet + total_win
    await db.commit()
    await db.refresh(current_user)

    return {
        "grid": [
            [{"id": cell["id"], "label": cell["label"]} for cell in row] for row in grid
        ],
        "win_amount": total_win,
        "win_cells": list(set(win_cells)),
        "coupon": f"RTX-SNACK-{random.randint(100, 999)}" if big_win else None,
        "bonus_points": current_user.bonus_points,
    }
