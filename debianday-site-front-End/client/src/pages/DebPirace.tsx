import React, { useState, useMemo } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { DebPiraceHero } from '@/components/debpirace/DebPiraceHero';
import { DebPiracePodium } from '@/components/debpirace/DebPiracePodium';
import { DebPiraceLeaderboardTable } from '@/components/debpirace/DebPiraceLeaderboardTable';
import { DebPiraceRules } from '@/components/debpirace/DebPiraceRules';
import {
  debpiraceEventInfo,
  debpiraceParticipants,
  debpiraceTracks,
  DebPiraceCategory,
} from '@/data/debpiraceData';

export default function DebPirace() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DebPiraceCategory>('Todos');
  const [isCodenamesHidden, setIsCodenamesHidden] = useState(false);
  const [eventData, setEventData] = useState(debpiraceEventInfo);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Set document title for SEO
  React.useEffect(() => {
    document.title = 'DEBPIRACE 2026 - Leaderboard | Debian Day JP';
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      const now = new Date();
      const formattedTime = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const formattedDate = now.toLocaleDateString('pt-BR');

      setEventData((prev) => ({
        ...prev,
        lastUpdated: `${formattedDate} - ${formattedTime}`,
      }));
      setIsRefreshing(false);
    }, 400);
  };

  // Filter participants based on search query and track category
  const filteredParticipants = useMemo(() => {
    return debpiraceParticipants.filter((p) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.codename.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'Todos' || p.track === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const maxScore = useMemo(() => {
    return Math.max(...debpiraceParticipants.map((p) => p.score), 1);
  }, []);

  // Top 3 for the podium
  const topParticipants = useMemo(() => {
    return debpiraceParticipants.slice(0, 3);
  }, []);

  return (
    <div className="debpirace-page min-h-screen flex flex-col transition-colors duration-300">
      {/* Background Debian Swirl Graphic */}
      <svg
        className="debpirace-swirl"
        viewBox="0 0 100 100"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M50 0C22.4 0 0 22.4 0 50s22.4 50 50 50 50-22.4 50-50S77.6 0 50 0zm0 90C27.9 90 10 72.1 10 50S27.9 10 50 10s40 17.9 40 40-17.9 40-40 40z" />
      </svg>

      <Navigation />

      <main className="flex-1 pb-12 relative z-10">
        {/* Hero & Controls */}
        <DebPiraceHero
          eventInfo={eventData}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          isCodenamesHidden={isCodenamesHidden}
          onToggleHideCodenames={() => setIsCodenamesHidden((prev) => !prev)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* Podium for Top 3 */}
        {selectedCategory === 'Todos' && !searchQuery && (
          <DebPiracePodium
            topParticipants={topParticipants}
            isCodenamesHidden={isCodenamesHidden}
          />
        )}

        {/* Dual Leaderboard Tables */}
        <DebPiraceLeaderboardTable
          participants={filteredParticipants}
          tracks={debpiraceTracks}
          maxScore={maxScore}
          isCodenamesHidden={isCodenamesHidden}
        />

        {/* Game Rules Card Grid */}
        <DebPiraceRules />
      </main>

      <Footer />
    </div>
  );
}
