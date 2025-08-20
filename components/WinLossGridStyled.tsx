'use client';

import { MatchSummary } from '@/lib/types';

interface WinLossGridProps {
  matches: MatchSummary[];
}

const styles = {
  card: {
    backgroundColor: '#162033',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '16px'
  },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: '16px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(10, 1fr)',
    gap: '4px',
    marginBottom: '16px'
  },
  cell: {
    aspectRatio: '1',
    borderRadius: '4px',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    position: 'relative' as const
  },
  winCell: {
    backgroundColor: '#16b474'
  },
  lossCell: {
    backgroundColor: '#e84057'
  },
  emptyCell: {
    backgroundColor: '#1a2538'
  },
  stats: {
    display: 'flex',
    justifyContent: 'space-between',
    paddingTop: '16px',
    borderTop: '1px solid #1a2538'
  },
  statItem: {
    textAlign: 'center' as const
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '4px'
  },
  statLabel: {
    fontSize: '12px',
    color: '#9ca3b4',
    textTransform: 'uppercase' as const
  },
  streakIndicator: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    marginTop: '8px'
  }
};

export default function WinLossGridStyled({ matches }: WinLossGridProps) {
  // Create grid data (show last 20 games)
  const gridSize = 20;
  const gridData = [];
  
  for (let i = 0; i < gridSize; i++) {
    if (i < matches.length) {
      gridData.push(matches[i]);
    } else {
      gridData.push(null);
    }
  }

  // Calculate streaks
  let currentStreak = 0;
  let longestWinStreak = 0;
  let longestLossStreak = 0;
  let tempWinStreak = 0;
  let tempLossStreak = 0;

  matches.forEach((match, index) => {
    if (match.win) {
      tempWinStreak++;
      tempLossStreak = 0;
      if (index === 0) currentStreak = tempWinStreak;
    } else {
      tempLossStreak++;
      tempWinStreak = 0;
      if (index === 0) currentStreak = -tempLossStreak;
    }
    
    longestWinStreak = Math.max(longestWinStreak, tempWinStreak);
    longestLossStreak = Math.max(longestLossStreak, tempLossStreak);
  });

  // Calculate stats
  const wins = matches.filter(m => m.win).length;
  const losses = matches.length - wins;
  const winRate = matches.length > 0 ? (wins / matches.length * 100).toFixed(1) : '0';

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Recent Games</h3>
      
      <div style={styles.grid}>
        {gridData.map((match, index) => (
          <div
            key={index}
            style={{
              ...styles.cell,
              ...(match === null ? styles.emptyCell : match.win ? styles.winCell : styles.lossCell)
            }}
            title={match ? `${match.championName} - ${match.kills}/${match.deaths}/${match.assists}` : 'No game'}
            onMouseEnter={(e) => {
              if (match) {
                e.currentTarget.style.transform = 'scale(1.2)';
                e.currentTarget.style.zIndex = '10';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.zIndex = '1';
            }}
          />
        ))}
      </div>

      <div style={styles.stats}>
        <div style={styles.statItem}>
          <div style={{ ...styles.statValue, color: '#16b474' }}>{wins}</div>
          <div style={styles.statLabel}>Wins</div>
        </div>
        
        <div style={styles.statItem}>
          <div style={{ ...styles.statValue, color: '#ffffff' }}>{winRate}%</div>
          <div style={styles.statLabel}>Win Rate</div>
        </div>
        
        <div style={styles.statItem}>
          <div style={{ ...styles.statValue, color: '#e84057' }}>{losses}</div>
          <div style={styles.statLabel}>Losses</div>
        </div>
      </div>

      {currentStreak !== 0 && (
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <span
            style={{
              ...styles.streakIndicator,
              backgroundColor: currentStreak > 0 ? '#16b474' : '#e84057',
              color: currentStreak > 0 ? '#000000' : '#ffffff'
            }}
          >
            {currentStreak > 0 ? `${currentStreak} Win Streak! 🔥` : `${Math.abs(currentStreak)} Loss Streak`}
          </span>
        </div>
      )}
    </div>
  );
}