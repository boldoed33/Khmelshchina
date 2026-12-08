from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field
from app.models.models import UserRole, BeerSeries, TapStatus, OrderStatus


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    role: UserRole
    bonus_points: int
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=2, max_length=1000)


class ReviewOut(BaseModel):
    id: int
    user_id: int
    username: str
    beer_id: int
    rating: int
    comment: str
    created_at: datetime


class BeerBase(BaseModel):
    name: str
    slug: str
    series: BeerSeries
    style: str
    abv: float
    ibu: int
    og: float
    price_per_liter: float
    description: str
    image_url: str = "/static/images/default_beer.png"
    stock_liters: float = 100.0
    is_available: bool = True


class BeerCreate(BeerBase):
    pass


class BeerUpdate(BaseModel):
    name: Optional[str] = None
    series: Optional[BeerSeries] = None
    style: Optional[str] = None
    abv: Optional[float] = None
    ibu: Optional[int] = None
    og: Optional[float] = None
    price_per_liter: Optional[float] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    stock_liters: Optional[float] = None
    is_available: Optional[bool] = None


class BeerOut(BeerBase):
    id: int
    avg_rating: float = 0.0
    reviews_count: int = 0

    class Config:
        from_attributes = True


class TapBeerShort(BaseModel):
    id: int
    name: str
    slug: str
    series: BeerSeries
    style: str
    abv: float
    ibu: int
    price_per_liter: float

    class Config:
        from_attributes = True


class TapOut(BaseModel):
    id: int
    tap_number: int
    beer_id: Optional[int]
    total_volume_l: float
    remaining_volume_l: float
    temperature_c: float
    status: TapStatus
    beer: Optional[TapBeerShort] = None

    class Config:
        from_attributes = True


class TapUpdate(BaseModel):
    beer_id: Optional[int] = None
    total_volume_l: Optional[float] = None
    remaining_volume_l: Optional[float] = None
    temperature_c: Optional[float] = None
    status: Optional[TapStatus] = None


class OrderItemCreate(BaseModel):
    beer_id: int
    volume_l: float = Field(..., gt=0)
    quantity: int = Field(..., ge=1, le=20)


import re
from pydantic import BaseModel, EmailStr, Field, field_validator


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=50)
    customer_phone: str = Field(..., min_length=11, max_length=18)
    pickup_time: str = Field(..., min_length=2, max_length=50)
    items: List[OrderItemCreate] = Field(..., min_length=1)

    @field_validator("customer_name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not re.match(r"^[А-Яа-яЁёA-Za-z\s\-]+$", cleaned):
            raise ValueError("Имя должно содержать только буквы")
        return cleaned

    @field_validator("customer_phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) != 11 or digits[0] not in ("7", "8"):
            raise ValueError(
                "Введите корректный 11-значный номер телефона (начинается с +7 или 8)"
            )
        return f"+7 ({digits[1:4]}) {digits[4:7]}-{digits[7:9]}-{digits[9:11]}"


class OrderItemOut(BaseModel):
    id: int
    beer_id: int
    beer_name: str
    beer_series: BeerSeries
    volume_l: float
    quantity: int
    unit_price: float


class OrderOut(BaseModel):
    id: int
    order_code: str
    user_id: Optional[int]
    customer_name: str
    customer_phone: str
    pickup_time: str
    total_price: float
    status: OrderStatus
    created_at: datetime
    items: List[OrderItemOut]


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
