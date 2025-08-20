'use client';

import { useState } from 'react';
import { MatchSummary } from '@/lib/types';
import { getChampionImageUrl, formatGameDuration, getTimeAgo } from '@/lib/riot-api';

interface EnhancedMatchHistoryProps {
  matches: MatchSummary[];
  loading: boolean;
  error: string | null;
}

const GAME_MODE_LABELS: { [key: string]: string } = {
  CLASSIC: 'Summoner\'s Rift',
  ARAM: 'ARAM',
  CHERRY: 'Arena',
  NEXUSBLITZ: 'Nexus Blitz',
  TUTORIAL: 'Tutorial',
};

const POSITION_ICONS: { [key: string]: string } = {
  TOP: '🛡️',
  JUNGLE: '🌲',
  MIDDLE: '⚡',
  BOTTOM: '🏹',
  UTILITY: '💎',
};

export default function EnhancedMatchHistory({ matches, loading, error }: EnhancedMatchHistoryProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const matchesPerPage = 20;
  
  const totalPages = Math.ceil(matches.length / matchesPerPage);
  const startIndex = (currentPage - 1) * matchesPerPage;
  const endIndex = startIndex + matchesPerPage;
  const currentMatches = matches.slice(startIndex, endIndex);
  
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="glass rounded-lg p-4 animate-pulse">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-700 rounded"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-700 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-24"></div>
              </div>
              <div className="h-8 bg-gray-700 rounded w-20"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-lg p-6 border border-red-500/20 bg-red-500/5">
        <p className="text-red-400 font-medium">Error loading matches</p>
        <p className="text-sm text-gray-400 mt-1">{error}</p>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="glass rounded-lg p-6 text-center">
        <p className="text-gray-400">No match history available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <p className="text-gray-400">
          Showing {startIndex + 1}-{Math.min(endIndex, matches.length)} of {matches.length} matches
        </p>
        {totalPages > 1 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-gray-800 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
            >
              Previous
            </button>
            <span className="text-gray-400">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-gray-800 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
      {currentMatches.map((match) => (
        <div
          key={match.matchId}
          className={`glass rounded-lg p-4 transition-all hover:scale-[1.01] ${
            match.win ? 'match-victory' : 'match-defeat'
          }`}
        >
          <div className="flex items-center justify-between">
            {/* Champion & Game Info */}
            <div className="flex items-center space-x-4">
              <div className="relative">
                <img
                  src={getChampionImageUrl(match.championName)}
                  alt={match.championName}
                  className="w-16 h-16 rounded-lg"
                />
                {match.teamPosition && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center text-xs">
                    {POSITION_ICONS[match.teamPosition] || '❓'}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="font-semibold text-white">{match.championName}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    match.win ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {match.win ? 'Victory' : 'Defeat'}
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-400">
                  <span>{GAME_MODE_LABELS[match.gameMode] || match.gameMode}</span>
                  <span>•</span>
                  <span>{formatGameDuration(match.gameDuration)}</span>
                  <span>•</span>
                  <span>{getTimeAgo(match.gameCreation)}</span>
                </div>
              </div>
            </div>

            {/* KDA Stats */}
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <div className="flex items-center space-x-1 text-lg font-bold">
                  <span className="text-white">{match.kills}</span>
                  <span className="text-gray-500">/</span>
                  <span className="text-red-400">{match.deaths}</span>
                  <span className="text-gray-500">/</span>
                  <span className="text-white">{match.assists}</span>
                </div>
                <div className={`text-sm font-medium ${
                  match.kda >= 3 ? 'text-green-400' : 
                  match.kda >= 2 ? 'text-yellow-400' : 
                  'text-gray-400'
                }`}>
                  {match.kda.toFixed(2)} KDA
                </div>
              </div>

              {/* CS & Vision */}
              <div className="grid grid-cols-2 gap-3 text-center">
                <div>
                  <p className="text-sm text-gray-400">CS</p>
                  <p className="text-white font-medium">{match.cs}</p>
                  <p className="text-xs text-gray-500">
                    {match.gameDuration > 0 ? (match.cs / (match.gameDuration / 60)).toFixed(1) : '0'}/min
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Vision</p>
                  <p className="text-white font-medium">{match.visionScore}</p>
                  <p className="text-xs text-gray-500">Score</p>
                </div>
              </div>

              {/* Damage Stats */}
              <div className="text-center">
                <p className="text-sm text-gray-400">Damage</p>
                <p className="text-white font-medium">
                  {(match.damageDealt / 1000).toFixed(1)}k
                </p>
                <div className="w-20 h-1 bg-gray-700 rounded-full mt-1">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                    style={{ width: `${Math.min(100, (match.damageDealt / 50000) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}