'use client';

import { ChampionStats } from '@/lib/types';
import { getChampionImageUrl } from '@/lib/riot-api';

interface EnhancedChampionStatsProps {
  champions: ChampionStats[];
  loading: boolean;
  error: string | null;
}

export default function EnhancedChampionStats({ champions, loading, error }: EnhancedChampionStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="glass rounded-lg p-4 animate-pulse">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-14 h-14 bg-gray-700 rounded"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-700 rounded w-24 mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-16"></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-2 bg-gray-700 rounded"></div>
              <div className="h-2 bg-gray-700 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-lg p-6 border border-red-500/20 bg-red-500/5">
        <p className="text-red-400 font-medium">Error loading champion stats</p>
        <p className="text-sm text-gray-400 mt-1">{error}</p>
      </div>
    );
  }

  if (!Array.isArray(champions) || champions.length === 0) {
    return (
      <div className="glass rounded-lg p-6 text-center">
        <p className="text-gray-400">No champion data available</p>
      </div>
    );
  }

  // Get top 3 champions for highlights
  const topChampions = champions.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Champions Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {topChampions.map((champion, index) => (
          <div
            key={champion.championName}
            className="glass rounded-xl p-6 card-hover relative overflow-hidden"
          >
            {/* Background gradient based on performance */}
            <div className={`absolute inset-0 opacity-10 bg-gradient-to-br ${
              champion.winRate >= 60 ? 'from-green-500 to-emerald-500' :
              champion.winRate >= 50 ? 'from-blue-500 to-purple-500' :
              'from-red-500 to-orange-500'
            }`} />
            
            {/* Rank Badge */}
            {index === 0 && (
              <div className="absolute top-2 right-2 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-black">👑</span>
              </div>
            )}

            <div className="relative">
              <div className="flex items-center space-x-4 mb-4">
                <img
                  src={getChampionImageUrl(champion.championName)}
                  alt={champion.championName}
                  className="w-16 h-16 rounded-lg border-2 border-white/10"
                />
                <div>
                  <h3 className="text-lg font-bold text-white">{champion.championName}</h3>
                  <p className="text-sm text-gray-400">{champion.gamesPlayed} games</p>
                </div>
              </div>

              {/* Win Rate Circle */}
              <div className="flex items-center justify-center mb-4">
                <div className="relative w-24 h-24">
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="36"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-gray-700"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="36"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 36}`}
                      strokeDashoffset={`${2 * Math.PI * 36 * (1 - champion.winRate / 100)}`}
                      className={`transition-all duration-1000 ${
                        champion.winRate >= 60 ? 'text-green-500' :
                        champion.winRate >= 50 ? 'text-blue-500' :
                        'text-red-500'
                      }`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">{champion.winRate}%</span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">W/L</span>
                  <span className="text-white">
                    <span className="text-green-400">{champion.wins}W</span>
                    {' / '}
                    <span className="text-red-400">{champion.losses}L</span>
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">KDA</span>
                  <span className={`font-bold ${
                    champion.averageKDA >= 3 ? 'text-green-400' :
                    champion.averageKDA >= 2 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {champion.averageKDA.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Avg Score</span>
                  <span className="text-white">
                    {champion.averageKills.toFixed(1)}/{champion.averageDeaths.toFixed(1)}/{champion.averageAssists.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* All Champions Table */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <h3 className="text-lg font-semibold text-white">All Champions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left p-4 text-sm font-medium text-gray-400">Champion</th>
                <th className="text-center p-4 text-sm font-medium text-gray-400">Games</th>
                <th className="text-center p-4 text-sm font-medium text-gray-400">Win Rate</th>
                <th className="text-center p-4 text-sm font-medium text-gray-400">KDA</th>
                <th className="text-center p-4 text-sm font-medium text-gray-400">K/D/A</th>
              </tr>
            </thead>
            <tbody>
              {champions.map((champion) => (
                <tr key={champion.championName} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={getChampionImageUrl(champion.championName)}
                        alt={champion.championName}
                        className="w-10 h-10 rounded"
                      />
                      <span className="font-medium text-white">{champion.championName}</span>
                    </div>
                  </td>
                  <td className="text-center p-4 text-white">{champion.gamesPlayed}</td>
                  <td className="text-center p-4">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            champion.winRate >= 60 ? 'bg-green-500' :
                            champion.winRate >= 50 ? 'bg-blue-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${champion.winRate}%` }}
                        />
                      </div>
                      <span className={`text-sm font-medium ${
                        champion.winRate >= 60 ? 'text-green-400' :
                        champion.winRate >= 50 ? 'text-blue-400' :
                        'text-red-400'
                      }`}>
                        {champion.winRate}%
                      </span>
                    </div>
                  </td>
                  <td className={`text-center p-4 font-medium ${
                    champion.averageKDA >= 3 ? 'text-green-400' :
                    champion.averageKDA >= 2 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {champion.averageKDA.toFixed(2)}
                  </td>
                  <td className="text-center p-4 text-gray-400 text-sm">
                    {champion.averageKills.toFixed(1)}/{champion.averageDeaths.toFixed(1)}/{champion.averageAssists.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}