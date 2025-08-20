'use client';

import { MatchSummary } from '@/lib/types';
import { getChampionImageUrl, formatGameDuration, getTimeAgo } from '@/lib/riot-api';

interface MatchHistoryProps {
  matches: MatchSummary[];
  loading: boolean;
  error: string | null;
}

export default function MatchHistory({ matches, loading, error }: MatchHistoryProps) {
  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Matches</h2>
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-700 rounded-lg p-4 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-600 rounded"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-600 rounded w-24 mb-2"></div>
                  <div className="h-3 bg-gray-600 rounded w-32"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Matches</h2>
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 text-red-400">
          <p className="font-semibold">Error loading matches</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  // Ensure matches is an array
  if (!Array.isArray(matches)) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Matches</h2>
        <p className="text-gray-400">No match data available</p>
      </div>
    );
  }

  // Analyze recent performance
  const recentGames = matches.slice(0, 10);
  const wins = recentGames.filter(m => m.win).length;
  const winRate = recentGames.length > 0 ? (wins / recentGames.length) * 100 : 0;
  
  // Check for streaks
  let currentStreak = 0;
  let streakType = '';
  if (matches.length > 0) {
    streakType = matches[0].win ? 'win' : 'loss';
    for (const match of matches) {
      if ((match.win && streakType === 'win') || (!match.win && streakType === 'loss')) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Recent Matches</h2>
        <div className="flex items-center space-x-4 text-sm">
          <div className="text-gray-400">
            Last 10: <span className="text-green-400">{wins}W</span> <span className="text-red-400">{10 - wins}L</span>
            <span className="text-white ml-2">({winRate.toFixed(0)}%)</span>
          </div>
          {currentStreak >= 3 && (
            <div className={`px-2 py-1 rounded ${streakType === 'win' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
              {currentStreak} game {streakType} streak
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {matches.map((match) => (
          <div
            key={match.matchId}
            className={`rounded-lg p-4 border-l-4 transition-all hover:shadow-lg ${
              match.win 
                ? 'bg-green-900/20 border-green-500 hover:bg-green-900/30' 
                : 'bg-red-900/20 border-red-500 hover:bg-red-900/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <img
                  src={getChampionImageUrl(match.championName)}
                  alt={match.championName}
                  className="w-12 h-12 rounded"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-white">{match.championName}</span>
                    <span className="text-xs text-gray-400">{match.teamPosition || 'N/A'}</span>
                  </div>
                  <div className="text-sm text-gray-400">
                    {match.gameMode} • {formatGameDuration(match.gameDuration)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold">
                    {match.kills}/{match.deaths}/{match.assists}
                  </div>
                  <div className="text-xs text-gray-400">
                    {match.kda} KDA
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-white">{match.cs} CS</div>
                  <div className="text-xs text-gray-400">
                    {match.gameDuration > 0 ? (match.cs / (match.gameDuration / 60)).toFixed(1) : '0'} CS/min
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`font-bold text-lg ${match.win ? 'text-green-400' : 'text-red-400'}`}>
                  {match.win ? 'Victory' : 'Defeat'}
                </div>
                <div className="text-xs text-gray-400">
                  {getTimeAgo(match.gameCreation)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}