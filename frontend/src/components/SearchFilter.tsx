import { Filter, RotateCcw, Search } from "lucide-react";
import { FilterState } from "../types";

interface SearchFilterProps {
  filters: FilterState;
  categories: readonly string[];
  onFilterChange: (updated: Partial<FilterState>) => void;
  onReset: () => void;
  resultCount: number;
}

export function SearchFilter({
  filters,
  categories,
  onFilterChange,
  onReset,
  resultCount,
}: SearchFilterProps) {
  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "ALL" ||
    filters.startDate !== "" ||
    filters.endDate !== "" ||
    filters.minPrice !== "" ||
    filters.maxPrice !== "";

  return (
    <section
      aria-label="Search and filter events"
      className="rounded-2xl border border-white/10 bg-[#11182B] p-4 shadow-lg sm:p-6"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFilterChange({ search: e.target.value })}
              placeholder="Search events by name or venue..."
              aria-label="Search events by name or venue"
              className="w-full rounded-xl border border-white/15 bg-[#0B1020] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Filter className="h-3.5 w-3.5 text-violet-400" />
              Category:
            </span>
            <button
              type="button"
              onClick={() => onFilterChange({ category: "ALL" })}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                filters.category === "ALL"
                  ? "bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] text-white shadow-sm"
                  : "border border-white/10 bg-[#17213A] text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onFilterChange({ category: cat })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  filters.category === cat
                    ? "bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] text-white shadow-sm"
                    : "border border-white/10 bg-[#17213A] text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">From Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => onFilterChange({ startDate: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-slate-100 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">To Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => onFilterChange({ endDate: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-slate-100 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Min Price (₹)</label>
            <input
              type="number"
              min={0}
              step="1"
              value={filters.minPrice}
              onChange={(e) => onFilterChange({ minPrice: e.target.value })}
              placeholder="0"
              className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Max Price (₹)</label>
            <input
              type="number"
              min={0}
              step="1"
              value={filters.maxPrice}
              onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
              placeholder="500"
              className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
            />
          </div>

          <div className="flex items-end justify-between gap-2 sm:justify-end">
            <span className="text-xs font-medium text-slate-400">
              {resultCount} {resultCount === 1 ? "event" : "events"} found
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#17213A] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
