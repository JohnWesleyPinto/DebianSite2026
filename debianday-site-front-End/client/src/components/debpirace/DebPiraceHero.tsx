import React from 'react';
import { Search, RefreshCw, Eye, EyeOff, Terminal, Shield } from 'lucide-react';
import { DebPiraceEventInfo, DebPiraceCategory, debpiraceCategories } from '@/data/debpiraceData';

interface DebPiraceHeroProps {
  eventInfo: DebPiraceEventInfo;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: DebPiraceCategory;
  onCategoryChange: (category: DebPiraceCategory) => void;
  isCodenamesHidden: boolean;
  onToggleHideCodenames: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const DebPiraceHero: React.FC<DebPiraceHeroProps> = ({
  eventInfo,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  isCodenamesHidden,
  onToggleHideCodenames,
  onRefresh,
  isRefreshing = false,
}) => {
  return (
    <header className="relative pt-6 pb-4 text-center z-10">
      {/* Flyer Image Banner at Top */}
      <div className="max-w-md mx-auto px-4 mb-6">
        <div className="debpirace-glass p-2.5 rounded-2xl border border-[#ff3d81]/30 shadow-[0_10px_40px_rgba(255,61,129,0.25)] hover:shadow-[0_15px_50px_rgba(255,61,129,0.35)] transition-all duration-300">
          <img
            src="/images/debpirace-flyer.jpg"
            alt="DebPirace - 10 Cards 5 Minutes"
            className="w-full h-auto rounded-xl object-contain max-h-[480px] mx-auto"
          />
        </div>
      </div>

      {/* Glass Status Bar */}
      <div className="max-w-5xl mx-auto px-4">
        <div className="debpirace-glass p-4 md:px-6 md:py-4 flex flex-wrap items-center justify-between gap-4 text-xs md:text-sm">
          {/* Status Items */}
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-2 text-[#9d92c2]">
              <Terminal className="w-4 h-4 text-[#7eebff]" />
              <span>Desafios:</span>
              <strong className="text-[#f1eefb] font-bold">{eventInfo.totalChallenges} cards</strong>
            </div>

            <div className="flex items-center gap-2 text-[#9d92c2]">
              <Shield className="w-4 h-4 text-[#b394ff]" />
              <span>Tempo Limite:</span>
              <strong className="text-[#f1eefb] font-bold">5 min / card</strong>
            </div>

            <div className="flex items-center gap-2 text-[#5be8a8] font-bold">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5be8a8] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#5be8a8]" />
              </span>
              <span>{eventInfo.statusText}</span>
            </div>
          </div>

          {/* Controls: Refresh & Reveal Toggle */}
          <div className="flex items-center gap-3">
            {/* Reveal / Hide Codenames Checkbox Toggle */}
            <label className="flex items-center gap-2 text-xs font-semibold text-[#9d92c2] bg-white/5 px-3 py-1.5 rounded-full border border-[#2c2247] cursor-pointer hover:border-[#b394ff]/40 transition-colors select-none">
              <input
                type="checkbox"
                checked={isCodenamesHidden}
                onChange={onToggleHideCodenames}
                className="w-4 h-4 accent-[#ff3d81] rounded cursor-pointer"
              />
              {isCodenamesHidden ? <EyeOff className="w-3.5 h-3.5 text-[#ff3d81]" /> : <Eye className="w-3.5 h-3.5 text-[#7eebff]" />}
              <span>Ocultar codinomes</span>
            </label>

            {/* Refresh Button */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#ff3d81]/15 text-[#ff3d81] border border-[#ff3d81]/40 hover:bg-[#ff3d81]/30 transition-all cursor-pointer disabled:opacity-50"
                title="Atualizar placar em tempo real"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Atualizar</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="max-w-5xl mx-auto px-4 mt-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#141025]/60 p-3 rounded-2xl border border-[#2c2247]">
          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9d92c2]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar por codinome ou nome..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#080510]/80 border border-[#2c2247] rounded-xl text-xs text-[#f1eefb] placeholder-[#9d92c2]/60 focus:outline-none focus:border-[#b394ff] transition-all"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {debpiraceCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#ff3d81] to-[#b394ff] text-white shadow-md shadow-pink-950/40'
                      : 'bg-white/5 text-[#9d92c2] hover:text-[#f1eefb] hover:bg-white/10 border border-[#2c2247]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
