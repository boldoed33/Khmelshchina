import asyncio
import random
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from app.core.config import settings
from app.core.database import engine, Base, AsyncSessionLocal
from app.models import models  # noqa: F401
from app.models.models import Tap, TapStatus
from app.api.routes import auth, beers, taps, orders, reviews


async def live_tap_telemetry_simulator():
    """Фоновый демон: имитирует живой розлив и подвоз новых кег в реальном времени."""
    while True:
        await asyncio.sleep(7)
        try:
            async with AsyncSessionLocal() as session:
                res = await session.execute(select(Tap).where(Tap.beer_id.is_not(None)))
                all_taps = list(res.scalars().all())
                if not all_taps:
                    continue

                tap = random.choice(all_taps)

                if tap.remaining_volume_l <= 2.0:
                    tap.remaining_volume_l = tap.total_volume_l
                    tap.status = TapStatus.ONLINE
                elif tap.status == TapStatus.ONLINE:
                    poured = random.choice([0.5, 1.0, 1.5])
                    tap.remaining_volume_l = round(
                        max(0.0, tap.remaining_volume_l - poured), 1
                    )
                    delta_temp = random.choice([-0.1, 0.0, 0.1])
                    tap.temperature_c = round(
                        max(3.5, min(7.0, tap.temperature_c + delta_temp)), 1
                    )

                await session.commit()
        except Exception as e:
            print(f"Ошибка фоновой телеметрии: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    task = asyncio.create_task(live_tap_telemetry_simulator())
    yield
    task.cancel()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="/app/static"), name="static")

app.include_router(auth.router, prefix="/api")
app.include_router(beers.router, prefix="/api")
app.include_router(taps.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(reviews.router, prefix="/api")


@app.get("/api/health")
async def health_check():
    return {"status": "ONLINE", "system": "Khmelshchina Core v1.0"}
