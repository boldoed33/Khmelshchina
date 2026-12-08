import enum
from datetime import datetime
from typing import List, Optional
from sqlalchemy import (
    String,
    Integer,
    Float,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
    Enum as SQLEnum,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class UserRole(str, enum.Enum):
    USER = "user"
    ADMIN = "admin"


class BeerSeries(str, enum.Enum):
    GTX = "GTX"
    RTX = "RTX"
    DLSS = "DLSS"


class TapStatus(str, enum.Enum):
    ONLINE = "ONLINE"
    COOLING = "COOLING"
    OFFLINE = "OFFLINE"


class OrderStatus(str, enum.Enum):
    PENDING = "PENDING"
    READY = "READY"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[UserRole] = mapped_column(SQLEnum(UserRole), default=UserRole.USER)
    bonus_points: Mapped[int] = mapped_column(
        Integer, default=100
    )  # Приветственные Хмель-коины
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    orders: Mapped[List["Order"]] = relationship(back_populates="user")
    reviews: Mapped[List["Review"]] = relationship(back_populates="user")


class Beer(Base):
    __tablename__ = "beers"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    series: Mapped[BeerSeries] = mapped_column(SQLEnum(BeerSeries), index=True)
    style: Mapped[str] = mapped_column(String(80))
    abv: Mapped[float] = mapped_column(Float)
    ibu: Mapped[int] = mapped_column(Integer)
    og: Mapped[float] = mapped_column(Float)
    price_per_liter: Mapped[float] = mapped_column(Float)
    description: Mapped[str] = mapped_column(Text)
    image_url: Mapped[str] = mapped_column(
        String(255), default="/static/images/default_beer.png"
    )
    stock_liters: Mapped[float] = mapped_column(Float, default=100.0)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True)

    tap: Mapped[Optional["Tap"]] = relationship(back_populates="beer", uselist=False)
    reviews: Mapped[List["Review"]] = relationship(
        back_populates="beer", cascade="all, delete-orphan"
    )


class Tap(Base):
    __tablename__ = "taps"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    tap_number: Mapped[int] = mapped_column(Integer, unique=True, index=True)
    beer_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("beers.id", ondelete="SET NULL"), nullable=True
    )
    total_volume_l: Mapped[float] = mapped_column(Float, default=30.0)
    remaining_volume_l: Mapped[float] = mapped_column(Float, default=30.0)
    temperature_c: Mapped[float] = mapped_column(Float, default=4.5)
    status: Mapped[TapStatus] = mapped_column(
        SQLEnum(TapStatus), default=TapStatus.ONLINE
    )

    beer: Mapped[Optional["Beer"]] = relationship(back_populates="tap")


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    order_code: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    user_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    customer_name: Mapped[str] = mapped_column(String(100))
    customer_phone: Mapped[str] = mapped_column(String(30))
    pickup_time: Mapped[str] = mapped_column(String(50))
    total_price: Mapped[float] = mapped_column(Float)
    status: Mapped[OrderStatus] = mapped_column(
        SQLEnum(OrderStatus), default=OrderStatus.PENDING
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    user: Mapped[Optional["User"]] = relationship(back_populates="orders")
    items: Mapped[List["OrderItem"]] = relationship(
        back_populates="order", cascade="all, delete-orphan"
    )


class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"))
    beer_id: Mapped[int] = mapped_column(ForeignKey("beers.id", ondelete="CASCADE"))
    volume_l: Mapped[float] = mapped_column(Float)  # 0.5, 1.0, 1.5
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    unit_price: Mapped[float] = mapped_column(Float)

    order: Mapped["Order"] = relationship(back_populates="items")
    beer: Mapped["Beer"] = relationship()


class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    beer_id: Mapped[int] = mapped_column(ForeignKey("beers.id", ondelete="CASCADE"))
    rating: Mapped[int] = mapped_column(Integer)  # 1..5
    comment: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="reviews")
    beer: Mapped["Beer"] = relationship(back_populates="reviews")
