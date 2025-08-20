'use client';

import { useState } from 'react';

interface HeaderProps {
  onSearch: (gameName: string, tagLine: string) => void;
  isSearching: boolean;
}

export default function Header({ onSearch, isSearching }: HeaderProps) {
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const [gameName, tagLine] = searchInput.split('#');
    if (gameName && tagLine) {
      onSearch(gameName.trim(), tagLine.trim());
    }
  };

  return (
    <header className="glass sticky top-0 z-50 border-b border-white/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">L</span>
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">LoL Tracker</h1>
                <p className="text-xs text-gray-400 -mt-1">Pro Analytics</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#overview" className="text-gray-300 hover:text-white transition-colors">Overview</a>
              <a href="#matches" className="text-gray-300 hover:text-white transition-colors">Matches</a>
              <a href="#champions" className="text-gray-300 hover:text-white transition-colors">Champions</a>
              <a href="#stats" className="text-gray-300 hover:text-white transition-colors">Stats</a>
            </nav>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Summoner#TAG"
                className="w-64 px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white/10 text-white placeholder-gray-400 transition-all"
                disabled={isSearching}
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <button
              type="submit"
              disabled={isSearching || !searchInput.includes('#')}
              className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed rounded-lg font-medium transition-all"
            >
              {isSearching ? (
                <span className="flex items-center space-x-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Loading...</span>
                </span>
              ) : 'Search'}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}