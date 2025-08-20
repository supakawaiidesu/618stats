'use client';

import { MatchSummary } from '@/lib/types';

interface WinLossGridProps {
  matches: MatchSummary[];
}

export default function WinLossGrid({ matches }: WinLossGridProps) {
  // Group matches by result streaks
  const getStreaks = () => {
    const streaks: { type: 'win' | 'loss'; count: number }[] = [];
    let currentStreak: { type: 'win' | 'loss'; count: number } | null = null;

    matches.forEach(match => {
      const type = match.win ? 'win' : 'loss';
      
      if (!currentStreak || currentStreak.type !== type) {
        if (currentStreak) streaks.push(currentStreak);
        currentStreak = { type, count: 1 };
      } else {
        currentStreak.count++;
      }
    });

    if (currentStreak) streaks.push(currentStreak);
    return streaks;
  };

  const streaks = getStreaks();
  const wins = matches.filter(m => m.win).length;
  const losses = matches.length - wins;
  const winRate = matches.length > 0 ? (wins / matches.length * 100) : 0;

  // Find longest streaks
  const longestWinStreak = Math.max(...streaks.filter(s => s.type === 'win').map(s => s.count), 0);
  const longestLossStreak = Math.max(...streaks.filter(s => s.type === 'loss').map(s => s.count), 0);

  return (
    <div className="card h-full">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold text-white">Win/Loss Pattern</h3>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-green-400 font-semibold">{wins}W</span>
          <span className="text-gray-400">/</span>
          <span className="text-red-400 font-semibold">{losses}L</span>
          <span className="text-gray-400">({winRate.toFixed(1)}%)</span>
        </div>
      </div>

      {/* Recent matches grid */}
      <div className="mb-4">
        <p className="text-xs text-gray-400 mb-2">Last {Math.min(30, matches.length)} games</p>
        <div className="grid grid-cols-10 gap-1">
          {matches.slice(0, 30).map((match, index) => (
            <div
              key={index}
              className={`h-6 rounded ${match.win ? 'win-cell' : 'loss-cell'} cursor-pointer transition-transform hover:scale-110`}
              title={`${match.championName} - ${match.win ? 'Victory' : 'Defeat'} (${match.kills}/${match.deaths}/${match.assists})`}
            />
          ))}
        </div>
      </div>

      {/* Streak visualization */}
      <div className="space-y-3">
        <p className="text-xs text-gray-400">Streak Pattern</p>
        <div className="flex gap-1 flex-wrap">
          {streaks.slice(0, 20).map((streak, index) => (
            <div
              key={index}
              className={`flex gap-0.5`}
            >
              {Array.from({ length: Math.min(streak.count, 10) }, (_, i) => (
                <div
                  key={i}
                  className={`w-2 h-6 rounded-sm ${
                    streak.type === 'win' ? 'bg-green-500' : 'bg-red-500'
                  } ${i === 0 ? 'opacity-100' : 'opacity-80'}`}
                />
              ))}
              {streak.count > 10 && (
                <span className="text-xs text-gray-400 ml-1">+{streak.count - 10}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Streak stats */}
      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-700">
        <div className="stat-card p-3">
          <p className="text-xs text-gray-400 mb-1">Longest Win Streak</p>
          <p className="text-2xl font-bold text-green-400">{longestWinStreak}</p>
          <p className="text-xs text-gray-500">games</p>
        </div>
        <div className="stat-card p-3">
          <p className="text-xs text-gray-400 mb-1">Longest Loss Streak</p>
          <p className="text-2xl font-bold text-red-400">{longestLossStreak}</p>
          <p className="text-xs text-gray-500">games</p>
        </div>
      </div>
    </div>
  );
}