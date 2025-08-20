'use client';

import { MatchSummary } from '@/lib/types';
import { useState } from 'react';

interface ActivityHeatmapProps {
  matches: MatchSummary[];
}

export default function ActivityHeatmap({ matches }: ActivityHeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<{ date: string; games: number; wins: number } | null>(null);

  // Generate last 12 weeks of data
  const generateHeatmapData = () => {
    const weeks = 12;
    const daysPerWeek = 7;
    const data: { date: Date; games: number; wins: number; losses: number }[][] = [];
    
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (weeks * 7) + (7 - today.getDay()));

    // Create a map of dates to match counts
    const matchMap = new Map<string, { games: number; wins: number }>();
    matches.forEach(match => {
      const date = new Date(match.gameCreation);
      const dateStr = date.toISOString().split('T')[0];
      const existing = matchMap.get(dateStr) || { games: 0, wins: 0 };
      matchMap.set(dateStr, {
        games: existing.games + 1,
        wins: existing.wins + (match.win ? 1 : 0)
      });
    });

    for (let week = 0; week < weeks; week++) {
      const weekData = [];
      for (let day = 0; day < daysPerWeek; day++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + (week * 7) + day);
        
        const dateStr = currentDate.toISOString().split('T')[0];
        const matchData = matchMap.get(dateStr) || { games: 0, wins: 0 };
        
        weekData.push({
          date: currentDate,
          games: matchData.games,
          wins: matchData.wins,
          losses: matchData.games - matchData.wins
        });
      }
      data.push(weekData);
    }
    
    return data;
  };

  const getActivityLevel = (games: number) => {
    if (games === 0) return 'activity-level-0';
    if (games <= 2) return 'activity-level-1';
    if (games <= 4) return 'activity-level-2';
    if (games <= 6) return 'activity-level-3';
    if (games <= 8) return 'activity-level-4';
    return 'activity-level-5';
  };

  const heatmapData = generateHeatmapData();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Calculate total stats
  const totalGames = matches.length;
  const totalWins = matches.filter(m => m.win).length;
  const winRate = totalGames > 0 ? (totalWins / totalGames * 100).toFixed(1) : '0';

  return (
    <div className="card h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">Activity Overview</h3>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-400">
            <span className="text-white font-semibold">{totalGames}</span> games
          </span>
          <span className="text-gray-400">
            <span className="text-green-400 font-semibold">{winRate}%</span> win rate
          </span>
        </div>
      </div>

      <div className="relative">
        {/* Day labels */}
        <div className="absolute -left-10 top-0 flex flex-col gap-[2px]">
          {days.map((day, i) => (
            <div key={day} className="h-[14px] flex items-center">
              {i % 2 === 1 && (
                <span className="text-xs text-gray-500">{day}</span>
              )}
            </div>
          ))}
        </div>

        {/* Heatmap grid */}
        <div className="flex gap-[3px] ml-2">
          {heatmapData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-[3px]">
              {week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`activity-cell ${getActivityLevel(day.games)} cursor-pointer relative`}
                  onMouseEnter={() => setHoveredCell({
                    date: day.date.toLocaleDateString(),
                    games: day.games,
                    wins: day.wins
                  })}
                  onMouseLeave={() => setHoveredCell(null)}
                  title={`${day.date.toLocaleDateString()}: ${day.games} games`}
                >
                  {day.wins > day.losses && day.games > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full opacity-80"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Month labels */}
        <div className="flex gap-[3px] ml-2 mt-2">
          {Array.from({ length: 3 }, (_, i) => {
            const month = new Date();
            month.setMonth(month.getMonth() - (2 - i));
            return (
              <div key={i} className="flex-1 text-xs text-gray-500">
                {months[month.getMonth()]}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 text-xs text-gray-400">
          <span>Less</span>
          <div className="flex gap-[3px]">
            {[0, 1, 2, 3, 4, 5].map(level => (
              <div key={level} className={`activity-cell activity-level-${level}`}></div>
            ))}
          </div>
          <span>More</span>
        </div>

        {/* Tooltip */}
        {hoveredCell && (
          <div className="tooltip absolute z-10 -top-16 left-1/2 -translate-x-1/2">
            <p className="font-semibold text-white">{hoveredCell.date}</p>
            <p className="text-gray-300">
              {hoveredCell.games} game{hoveredCell.games !== 1 ? 's' : ''}
              {hoveredCell.games > 0 && (
                <span className="text-green-400 ml-2">
                  {hoveredCell.wins}W {hoveredCell.games - hoveredCell.wins}L
                </span>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}