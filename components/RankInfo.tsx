'use client';

import { RankedInfo } from '@/lib/types';

interface RankInfoProps {
  rankedInfo: RankedInfo[];
  loading: boolean;
  error: string | null;
}

const TIER_COLORS: { [key: string]: string } = {
  IRON: 'text-gray-400',
  BRONZE: 'text-orange-600',
  SILVER: 'text-gray-300',
  GOLD: 'text-yellow-400',
  PLATINUM: 'text-cyan-400',
  EMERALD: 'text-emerald-400',
  DIAMOND: 'text-purple-400',
  MASTER: 'text-purple-500',
  GRANDMASTER: 'text-red-500',
  CHALLENGER: 'text-red-600',
};

const QUEUE_NAMES: { [key: string]: string } = {
  RANKED_SOLO_5x5: 'Ranked Solo/Duo',
  RANKED_FLEX_SR: 'Ranked Flex',
  RANKED_TFT_DOUBLE_UP: 'TFT Double Up',
};

export default function RankInfo({ rankedInfo, loading, error }: RankInfoProps) {
  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Ranked Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-gray-700 rounded-lg p-4 animate-pulse">
              <div className="h-4 bg-gray-600 rounded w-32 mb-2"></div>
              <div className="h-8 bg-gray-600 rounded w-24 mb-2"></div>
              <div className="h-3 bg-gray-600 rounded w-full"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Ranked Information</h2>
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 text-red-400">
          <p className="font-semibold">Error loading ranked info</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  // Ensure rankedInfo is an array
  if (!Array.isArray(rankedInfo)) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Ranked Information</h2>
        <p className="text-gray-400">No ranked data available</p>
      </div>
    );
  }

  const soloQueue = rankedInfo.find(r => r.queueType === 'RANKED_SOLO_5x5');
  const flexQueue = rankedInfo.find(r => r.queueType === 'RANKED_FLEX_SR');

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Ranked Information</h2>
      
      {rankedInfo.length === 0 ? (
        <p className="text-gray-400">No ranked data available</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[soloQueue, flexQueue].filter(Boolean).map((queue) => {
            if (!queue) return null;
            
            const winRate = queue.wins + queue.losses > 0 
              ? (queue.wins / (queue.wins + queue.losses)) * 100 
              : 0;
            
            return (
              <div
                key={queue.queueType}
                className="bg-gray-700 rounded-lg p-4"
              >
                <h3 className="font-semibold text-white mb-2">
                  {QUEUE_NAMES[queue.queueType] || queue.queueType}
                </h3>
                
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`text-3xl font-bold ${TIER_COLORS[queue.tier] || 'text-white'}`}>
                    {queue.tier} {queue.rank}
                  </div>
                  <div className="text-xl text-white">
                    {queue.leaguePoints} LP
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Win Rate</span>
                    <span className={`font-semibold ${
                      winRate >= 55 ? 'text-green-400' : 
                      winRate >= 50 ? 'text-yellow-400' : 
                      'text-red-400'
                    }`}>
                      {winRate.toFixed(1)}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Games</span>
                    <span className="text-white">
                      <span className="text-green-400">{queue.wins}W</span>
                      <span className="text-gray-400 mx-1">/</span>
                      <span className="text-red-400">{queue.losses}L</span>
                    </span>
                  </div>
                  
                  {queue.hotStreak && (
                    <div className="mt-2 text-center">
                      <span className="bg-orange-500/20 text-orange-400 text-xs px-2 py-1 rounded">
                        🔥 Hot Streak
                      </span>
                    </div>
                  )}
                  
                  {queue.veteran && (
                    <div className="mt-2 text-center">
                      <span className="bg-purple-500/20 text-purple-400 text-xs px-2 py-1 rounded">
                        Veteran
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}