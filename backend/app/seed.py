import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.models import User, UserRole, Beer, BeerSeries, Tap, TapStatus


async def seed_data():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Проверяем, не заполнена ли уже БД
        existing_user = await session.execute(
            select(User).where(User.username == "admin")
        )
        if existing_user.scalar_one_or_none():
            print("⚠️ База данных уже инициализирована. Пропускаем сидинг.")
            return

        admin = User(
            username="admin",
            email="admin@khmelshchina.ru",
            password_hash=get_password_hash("admin123"),
            role=UserRole.ADMIN,
            bonus_points=9999,
        )
        tester = User(
            username="jensen_huang",
            email="jensen@nvidia-beer.ru",
            password_hash=get_password_hash("leatherjacket"),
            role=UserRole.USER,
            bonus_points=500,
        )
        session.add_all([admin, tester])

        beers = [
            Beer(
                name="RTX 4090 Ti Imperial Stout",
                slug="rtx-4090-ti-imperial-stout",
                series=BeerSeries.RTX,
                style="Russian Imperial Stout",
                abv=11.5,
                ibu=65,
                og=26.0,
                price_per_liter=690.0,
                description="Флагманский имперский стаут с трассировкой вкуса жареного солода, горького шоколада и выдержкой на дубовой щепе. Максимальная производительность в каждом глотке.",
                stock_liters=85.0,
            ),
            Beer(
                name="RTX 4080 Double NEIPA",
                slug="rtx-4080-double-neipa",
                series=BeerSeries.RTX,
                style="Double New England IPA",
                abv=8.4,
                ibu=55,
                og=19.5,
                price_per_liter=580.0,
                description="Двойное сухое охмеление Citra и Mosaic. Сочный тропический взрыв манго и маракуйи без лишней горечи.",
                stock_liters=110.0,
            ),
            Beer(
                name="RTX 4070 Cyber Sour Mango-Chili",
                slug="rtx-4070-cyber-sour",
                series=BeerSeries.RTX,
                style="Fruited Sour Ale",
                abv=6.2,
                ibu=12,
                og=15.0,
                price_per_liter=540.0,
                description="Освежающий кислый эль с пюре спелого манго и легким разогревом чили-перца на финише.",
                stock_liters=95.0,
            ),
            Beer(
                name="GTX 1080 Ti Czech Pilsner",
                slug="gtx-1080-ti-pilsner",
                series=BeerSeries.GTX,
                style="Bohemian Pilsner",
                abv=4.9,
                ibu=38,
                og=12.0,
                price_per_liter=360.0,
                description="Легендарная неубиваемая классика на жатецком хмеле. Кристальная чистота вкуса и благородная хмелевая горчинка.",
                stock_liters=200.0,
            ),
            Beer(
                name="GTX 1660 Super Bavarian Weizen",
                slug="gtx-1660-super-weizen",
                series=BeerSeries.GTX,
                style="Hefeweizen",
                abv=5.2,
                ibu=14,
                og=12.5,
                price_per_liter=380.0,
                description="Мягкое нефильтрованное пшеничное с яркими нотами банана и гвоздики. Стабильный FPS на любой вечеринке.",
                stock_liters=160.0,
            ),
            Beer(
                name="DLSS 3.5 Frame Gen Zero IPA",
                slug="dlss-35-zero-ipa",
                series=BeerSeries.DLSS,
                style="Non-Alcoholic IPA",
                abv=0.5,
                ibu=35,
                og=6.5,
                price_per_liter=420.0,
                description="Умная генерация хмелевого вкуса без алкогольной нагрузки. Максимум аромата при нулевых лагах на следующее утро.",
                stock_liters=120.0,
            ),
        ]
        session.add_all(beers)
        await session.flush()

        taps = [
            Tap(
                tap_number=1,
                beer_id=beers[0].id,
                total_volume_l=30.0,
                remaining_volume_l=18.5,
                temperature_c=6.5,
                status=TapStatus.ONLINE,
            ),
            Tap(
                tap_number=2,
                beer_id=beers[1].id,
                total_volume_l=30.0,
                remaining_volume_l=24.0,
                temperature_c=5.0,
                status=TapStatus.ONLINE,
            ),
            Tap(
                tap_number=3,
                beer_id=beers[2].id,
                total_volume_l=30.0,
                remaining_volume_l=9.2,
                temperature_c=4.8,
                status=TapStatus.ONLINE,
            ),
            Tap(
                tap_number=4,
                beer_id=beers[3].id,
                total_volume_l=50.0,
                remaining_volume_l=42.5,
                temperature_c=4.0,
                status=TapStatus.ONLINE,
            ),
            Tap(
                tap_number=5,
                beer_id=beers[4].id,
                total_volume_l=50.0,
                remaining_volume_l=12.0,
                temperature_c=4.2,
                status=TapStatus.COOLING,
            ),
            Tap(
                tap_number=6,
                beer_id=beers[5].id,
                total_volume_l=30.0,
                remaining_volume_l=27.5,
                temperature_c=4.5,
                status=TapStatus.ONLINE,
            ),
        ]
        session.add_all(taps)

        await session.commit()
        print("✅ База данных «Хмельщина» успешно заполнена стартовыми данными!")


if __name__ == "__main__":
    asyncio.run(seed_data())
