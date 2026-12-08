import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, Search } from "lucide-react";
import { StoreProvider, useStore } from "./store/useStore";
import { api } from "./api/client";
import { Beer, Tap, BeerSeries } from "./types";
import { Navbar } from "./components/Navbar";
import { CircuitBackground } from "./components/CircuitBackground";
import { HeroSection } from "./components/HeroSection";
import { TapTelemetry } from "./components/TapTelemetry";
import { BeerCard } from "./components/BeerCard";
import { BeerDetailsModal } from "./components/BeerDetailsModal";
import { SideMenuDrawer } from "./components/SideMenuDrawer";
import { LiveToasts } from "./components/LiveToasts";
import { GeforceOverlay } from "./components/GeforceOverlay";
import { SlotsModal } from "./components/SlotsModal";
import { CartDrawer } from "./components/CartDrawer";
import { AuthModal } from "./components/AuthModal";
import { BoxBuilderPage } from "./pages/BoxBuilderPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AdminPage } from "./pages/AdminPage";

const MainContent: React.FC = () => {
  const { addToCart, setIsCartOpen } = useStore();
  const [activeTab, setActiveTab] = useState<
    "home" | "builder" | "profile" | "admin"
  >("home");
  const [beers, setBeers] = useState<Beer[]>([]);
  const [taps, setTaps] = useState<Tap[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBeer, setSelectedBeer] = useState<Beer | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [isSlotsOpen, setIsSlotsOpen] = useState(false);
  const [ocMode, setOcMode] = useState(false);

  const [selectedSeries, setSelectedSeries] = useState<BeerSeries | "ALL">(
    "ALL",
  );
  const [maxAbv, setMaxAbv] = useState<number>(15);
  const [maxIbu, setMaxIbu] = useState<number>(100);
  const [searchQuery, setSearchQuery] = useState("");

  const catalogRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    try {
      const [beersRes, tapsRes] = await Promise.all([
        api.get<Beer[]>("/beers"),
        api.get<Tap[]>("/taps"),
      ]);
      setBeers(beersRes.data);
      setTaps(tapsRes.data);
    } catch (e) {
      console.error("Ошибка загрузки данных:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      api
        .get<Tap[]>("/taps")
        .then((res) => setTaps(res.data))
        .catch(() => {});
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const filteredBeers = beers.filter((b) => {
    if (selectedSeries !== "ALL" && b.series !== selectedSeries) return false;
    if (b.abv > maxAbv) return false;
    if (b.ibu > maxIbu) return false;
    if (
      searchQuery &&
      !b.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !b.style.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleQuickAdd = (beer: Beer, volume = 1.0) => {
    addToCart(beer, volume);
    setIsCartOpen(true);
  };
  return (
    <div className="min-h-screen nv-grid-bg flex flex-col relative">
      <CircuitBackground ocMode={ocMode} />
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenOverlay={() => setIsOverlayOpen(true)}
        onOpenSlots={() => setIsSlotsOpen(true)}
      />

      <main className="flex-1 relative z-10">
        {activeTab === "home" && (
          <>
            <HeroSection
              onExploreClick={() =>
                catalogRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              onBuilderClick={() => setActiveTab("builder")}
              ocMode={ocMode}
            />

            <TapTelemetry
              taps={taps}
              beers={beers}
              onQuickAdd={(beer) => handleQuickAdd(beer, 1.0)}
              onOpenDetails={(beer) => setSelectedBeer(beer)}
            />

            <section
              ref={catalogRef}
              className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#262626]"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <div className="flex items-center gap-2 text-[#76B900] font-mono text-xs font-bold uppercase mb-1">
                    <SlidersHorizontal className="w-4 h-4" />
                    БЕНЧМАРК ПАРАМЕТРОВ
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                    Архитектура вкуса — Линейка релизов
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2 bg-[#141414] p-1.5 rounded-xl border border-[#262626]">
                  {[
                    { id: "ALL", label: "Все серии" },
                    { id: "RTX", label: "RTX (Экстрим)" },
                    { id: "GTX", label: "GTX (Классика)" },
                    { id: "DLSS", label: "DLSS (0.5% Без лагов)" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() =>
                        setSelectedSeries(tab.id as BeerSeries | "ALL")
                      }
                      className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                        selectedSeries === tab.id
                          ? "bg-[#76B900] text-black shadow-nv-glow"
                          : "text-white hover:text-[#76B900]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#141414] border border-[#262626] rounded-2xl p-5 mb-8 grid md:grid-cols-3 gap-6 items-center">
                <div className="relative">
                  <Search className="w-4 h-4 text-white absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Поиск по названию или стилю..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-white">МАКС. КРЕПОСТЬ (ABV):</span>
                    <span className="text-[#76B900] font-bold">
                      до {maxAbv}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={15}
                    step={0.5}
                    value={maxAbv}
                    onChange={(e) => setMaxAbv(Number(e.target.value))}
                    className="w-full accent-[#76B900] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-white">МАКС. ГОРЕЧЬ (IBU):</span>
                    <span className="text-[#76B900] font-bold">
                      до {maxIbu} IBU
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={maxIbu}
                    onChange={(e) => setMaxIbu(Number(e.target.value))}
                    className="w-full accent-[#76B900] cursor-pointer"
                  />
                </div>
              </div>

              {loading ? (
                <div className="text-center py-20 font-mono text-white">
                  Загрузка данных с серверов Хмельщина...
                </div>
              ) : filteredBeers.length === 0 ? (
                <div className="text-center py-16 bg-[#141414] rounded-2xl border border-[#262626]">
                  <p className="text-white mb-3">
                    По заданным параметрам сортов не найдено.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedSeries("ALL");
                      setMaxAbv(15);
                      setMaxIbu(100);
                      setSearchQuery("");
                    }}
                    className="px-4 py-2 rounded-xl bg-[#76B900] text-black font-bold text-xs uppercase"
                  >
                    Сбросить фильтры
                  </button>
                </div>
              ) : (
                <motion.div
                  layout
                  className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  <AnimatePresence>
                    {filteredBeers.map((beer) => (
                      <BeerCard
                        key={beer.id}
                        beer={beer}
                        onAdd={(b, vol) => handleQuickAdd(b, vol)}
                        onOpenDetails={(b) => setSelectedBeer(b)}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </section>
          </>
        )}

        {activeTab === "builder" && <BoxBuilderPage beers={beers} />}
        {activeTab === "profile" && <ProfilePage />}
        {activeTab === "admin" && (
          <AdminPage taps={taps} onDataChanged={fetchData} />
        )}
      </main>

      <footer className="border-t border-[#262626] bg-[#080808] py-8 mt-16 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-white">
          <div>© 2026 ХМЕЛЬЩИНА DEV • ВСЕ ПРАВА ЗАЩИЩЕНЫ • 18+</div>
          <div>ЧРЕЗМЕРНОЕ УПОТРЕБЛЕНИЕ АЛКОГОЛЯ ВРЕДИТ ВАШЕМУ ЗДОРОВЬЮ</div>
        </div>
      </footer>

      <SideMenuDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onNavigate={(tab) => setActiveTab(tab)}
        beers={beers}
        onSelectBeerForReview={(beer) => setSelectedBeer(beer)}
      />
      <LiveToasts taps={taps} />
      <GeforceOverlay
        isOpen={isOverlayOpen}
        onClose={() => setIsOverlayOpen(false)}
        onToggle={() => setIsOverlayOpen((prev) => !prev)}
        taps={taps}
        ocMode={ocMode}
        setOcMode={setOcMode}
      />
      <SlotsModal isOpen={isSlotsOpen} onClose={() => setIsSlotsOpen(false)} />
      <BeerDetailsModal
        beer={selectedBeer}
        onClose={() => setSelectedBeer(null)}
        onReviewAdded={fetchData}
      />
      <CartDrawer />
      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainContent />
    </StoreProvider>
  );
}
