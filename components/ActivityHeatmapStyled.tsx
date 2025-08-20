'use client';

import { MatchSummary } from '@/lib/types';
import { useState } from 'react';

interface ActivityHeatmapProps {
  matches: MatchSummary[];
}

const styles = {
  card: {
    backgroundColor: '#162033',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '16px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#ffffff'
  },
  stats: {
    display: 'flex',
    gap: '16px',
    fontSize: '14px',
    color: '#9ca3b4'
  },
  heatmapContainer: {
    position: 'relative' as const,
    overflowX: 'auto' as const
  },
  dayLabels: {
    position: 'absolute' as const,
    left: '-35px',
    top: '0',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '3px'
  },
  dayLabel: {
    height: '15px',
    display: 'flex',
    alignItems: 'center',
    fontSize: '11px',
    color: '#596273'
  },
  grid: {
    display: 'flex',
    gap: '3px',
    marginLeft: '8px'
  },
  week: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '3px'
  },
  cell: {
    width: '15px',
    height: '15px',
    borderRadius: '2px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative' as const
  },
  monthLabels: {
    display: 'flex',
    gap: '3px',
    marginLeft: '8px',
    marginTop: '8px'
  },
  monthLabel: {
    flex: 1,
    fontSize: '11px',
    color: '#596273'
  },
  legend: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '16px',
    fontSize: '11px',
    color: '#596273'
  },
  legendCells: {
    display: 'flex',
    gap: '3px'
  },
  tooltip: {
    position: 'absolute' as const,
    top: '-60px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#1a2538',
    border: '1px solid #2a3441',
    borderRadius: '6px',
    padding: '8px 12px',
    fontSize: '12px',
    whiteSpace: 'nowrap' as const,
    zIndex: 1000,
    pointerEvents: 'none' as const,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)'
  },
  winDot: {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '6px',
    height: '6px',
    backgroundColor: '#16b474',
    borderRadius: '50%',
    opacity: 0.8
  }
};

const getActivityColor = (games: number) => {
  if (games === 0) return '#0f1923';
  if (games <= 2) return 'rgba(22, 180, 116, 0.2)';
  if (games <= 4) return 'rgba(22, 180, 116, 0.4)';
  if (games <= 6) return 'rgba(22, 180, 116, 0.6)';
  if (games <= 8) return 'rgba(22, 180, 116, 0.8)';
  return '#16b474';
};

export default function ActivityHeatmapStyled({ matches }: ActivityHeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<{ date: string; games: number; wins: number } | null>(null);

  const generateHeatmapData = () => {
    const weeks = 12;
    const daysPerWeek = 7;
    const data: { date: Date; games: number; wins: number; losses: number }[][] = [];
    
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (weeks * 7) + (7 - today.getDay()));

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

  const heatmapData = generateHeatmapData();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const totalGames = matches.length;
  const totalWins = matches.filter(m => m.win).length;
  const winRate = totalGames > 0 ? (totalWins / totalGames * 100).toFixed(1) : '0';

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.title}>Activity Overview</h3>
        <div style={styles.stats}>
          <span>
            <span style={{ color: '#ffffff', fontWeight: '600' }}>{totalGames}</span> games
          </span>
          <span>
            <span style={{ color: '#16b474', fontWeight: '600' }}>{winRate}%</span> win rate
          </span>
        </div>
      </div>

      <div style={styles.heatmapContainer}>
        <div style={styles.dayLabels}>
          {days.map((day, i) => (
            <div key={day} style={styles.dayLabel}>
              {i % 2 === 1 && day}
            </div>
          ))}
        </div>

        <div style={styles.grid}>
          {heatmapData.map((week, weekIndex) => (
            <div key={weekIndex} style={styles.week}>
              {week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  style={{
                    ...styles.cell,
                    backgroundColor: getActivityColor(day.games),
                    border: '1px solid #1a2538'
                  }}
                  onMouseEnter={() => setHoveredCell({
                    date: day.date.toLocaleDateString(),
                    games: day.games,
                    wins: day.wins
                  })}
                  onMouseLeave={() => setHoveredCell(null)}
                >
                  {day.wins > day.losses && day.games > 0 && (
                    <div style={styles.winDot} />
                  )}
                  {hoveredCell?.date === day.date.toLocaleDateString() && (
                    <div style={styles.tooltip}>
                      <div style={{ fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                        {hoveredCell.date}
                      </div>
                      <div style={{ color: '#9ca3b4' }}>
                        {hoveredCell.games} game{hoveredCell.games !== 1 ? 's' : ''}
                        {hoveredCell.games > 0 && (
                          <span style={{ color: '#16b474', marginLeft: '8px' }}>
                            {hoveredCell.wins}W {hoveredCell.games - hoveredCell.wins}L
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div style={styles.monthLabels}>
          {Array.from({ length: 3 }, (_, i) => {
            const month = new Date();
            month.setMonth(month.getMonth() - (2 - i));
            return (
              <div key={i} style={styles.monthLabel}>
                {months[month.getMonth()]}
              </div>
            );
          })}
        </div>

        <div style={styles.legend}>
          <span>Less</span>
          <div style={styles.legendCells}>
            {[0, 1, 2, 3, 4, 5].map(level => (
              <div
                key={level}
                style={{
                  ...styles.cell,
                  backgroundColor: getActivityColor(level * 2),
                  border: '1px solid #1a2538'
                }}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}