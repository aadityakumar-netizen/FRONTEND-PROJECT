import { useMemo, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Filters from "./components/Filters";
import ResultsMeta from "./components/ResultsMeta";
import HotelGrid from "./components/HotelGrid";
import Pagination from "./components/Pagination";
import DetailModal from "./components/DetailModal";
import Footer from "./components/Footer";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useHotels } from "./hooks/useHotels";

const DEFAULT_FILTERS = {
  location: "",
  minPrice: "",
  maxPrice: "",
  minRating: "",
  maxRating: "",
  orderBy: "",
};

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [limit, setLimit] = useState(24);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);

  const debouncedSearch = useDebouncedValue(searchTerm, 400);
  const debouncedFilters = useDebouncedValue(filters, 500);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      location: debouncedSearch ? undefined : debouncedFilters.location || undefined,
      min_price: debouncedFilters.minPrice || undefined,
      max_price: debouncedFilters.maxPrice || undefined,
      min_rating: debouncedFilters.minRating || undefined,
      max_rating: debouncedFilters.maxRating || undefined,
      order_by: debouncedFilters.orderBy || undefined,
      limit,
      skip: (page - 1) * limit,
    }),
    [debouncedSearch, debouncedFilters, limit, page]
  );

  const { hotels, count, loading, error } = useHotels(queryParams);

  function resetToPage1() {
    setPage(1);
  }

  function handleFiltersChange(next) {
    setFilters(next);
    resetToPage1();
  }

  function handleSearchSubmit() {
    resetToPage1();
  }

  function handleReset() {
    setSearchTerm("");
    setFilters(DEFAULT_FILTERS);
    setLimit(24);
    setPage(1);
  }

  function handleLimitChange(next) {
    setLimit(next);
    resetToPage1();
  }

  function handlePageChange(next) {
    setPage(next);
    document.querySelector(".results-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const from = count === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(from + hotels.length - 1, count);

  return (
    <>
      <Header />

      <main>
        <Hero searchTerm={searchTerm} onSearchChange={setSearchTerm} onSubmit={handleSearchSubmit} />

        <Filters filters={filters} onChange={handleFiltersChange} onReset={handleReset} />

        <section className="results-section">
          <div className="results-inner">
            <ResultsMeta
              from={from}
              to={to}
              total={count}
              limit={limit}
              onLimitChange={handleLimitChange}
              loading={loading}
            />

            <HotelGrid
              hotels={hotels}
              loading={loading}
              error={error}
              limit={limit}
              onSelect={setSelectedId}
              onReset={handleReset}
            />

            <Pagination total={count} limit={limit} page={page} onPageChange={handlePageChange} />
          </div>
        </section>
      </main>

      {selectedId && <DetailModal hotelId={selectedId} onClose={() => setSelectedId(null)} />}

      <Footer />
    </>
  );
}
