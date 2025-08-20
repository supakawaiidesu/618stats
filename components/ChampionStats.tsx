'use client';

import { ChampionStats } from '@/lib/types';
import { getChampionImageUrl } from '@/lib/riot-api';

interface ChampionStatsProps {
  champions: ChampionStats[];
  loading: boolean;
  error: string | null;
}

export default function ChampionStatsComponent({ champions, loading, error }: ChampionStatsProps) {
  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Champion Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-700 rounded-lg p-4 animate-pulse">
              <div className="flex items-center space-x-3">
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
        <h2 className="text-xl font-bold text-white mb-4">Champion Statistics</h2>
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 text-red-400">
          <p className="font-semibold">Error loading champion stats</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  // Ensure champions is an array
  if (!Array.isArray(champions)) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Champion Statistics</h2>
        <p className="text-gray-400">No champion data available</p>
      </div>
    );
  }

  const topChampions = champions.slice(0, 6);

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Champion Statistics</h2>
      
      {champions.length === 0 ? (
        <p className="text-gray-400">No champion data available</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topChampions.map((champion) => (
            <div
              key={champion.championName}
              className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-center space-x-3 mb-3">
                <img
                  src={getChampionImageUrl(champion.championName)}
                  alt={champion.championName}
                  className="w-12 h-12 rounded"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-white">{champion.championName}</h3>
                  <p className="text-sm text-gray-400">
                    {champion.gamesPlayed} game{champion.gamesPlayed !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className={`text-2xl font-bold ${
                  champion.winRate >= 60 ? 'text-green-400' : 
                  champion.winRate >= 50 ? 'text-yellow-400' : 
                  'text-red-400'
                }`}>
                  {champion.winRate}%
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Win/Loss</span>
                  <span className="text-white">
                    <span className="text-green-400">{champion.wins}W</span> / 
                    <span className="text-red-400 ml-1">{champion.losses}L</span>
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Avg KDA</span>
                  <span className={`font-semibold ${
                    champion.averageKDA >= 3 ? 'text-green-400' : 
                    champion.averageKDA >= 2 ? 'text-yellow-400' : 
                    'text-red-400'
                  }`}>
                    {champion.averageKDA}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">K/D/A</span>
                  <span className="text-white">
                    {champion.averageKills}/{champion.averageDeaths}/{champion.averageAssists}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}