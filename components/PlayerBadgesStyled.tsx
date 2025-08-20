'use client';

import { MatchSummary, ChampionStats } from '@/lib/types';

interface PlayerBadgesProps {
  matches: MatchSummary[];
  champions: ChampionStats[];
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
    marginBottom: '20px'
  },
  badgesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '12px'
  },
  badge: {
    backgroundColor: '#1a2538',
    borderRadius: '8px',
    padding: '16px',
    textAlign: 'center' as const,
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    border: '1px solid transparent'
  },
  badgeIcon: {
    fontSize: '32px',
    marginBottom: '8px'
  },
  badgeTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: '4px'
  },
  badgeValue: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '4px'
  },
  badgeDescription: {
    fontSize: '11px',
    color: '#9ca3b4'
  }
};

export default function PlayerBadgesStyled({ matches, champions }: PlayerBadgesProps) {
  // Calculate various player behavior metrics
  const totalGames = matches.length;
  const wins = matches.filter(m => m.win).length;
  const avgKills = totalGames > 0 ? matches.reduce((acc, m) => acc + m.kills, 0) / totalGames : 0;
  const avgDeaths = totalGames > 0 ? matches.reduce((acc, m) => acc + m.deaths, 0) / totalGames : 0;
  const avgAssists = totalGames > 0 ? matches.reduce((acc, m) => acc + m.assists, 0) / totalGames : 0;
  const avgCS = totalGames > 0 ? matches.reduce((acc, m) => acc + m.cs, 0) / totalGames : 0;
  const avgKDA = avgDeaths > 0 ? (avgKills + avgAssists) / avgDeaths : avgKills + avgAssists;
  const winRate = totalGames > 0 ? (wins / totalGames * 100) : 0;

  // Determine player traits
  const badges = [];

  // KDA Badge
  if (avgKDA >= 4) {
    badges.push({
      icon: '⭐',
      title: 'KDA Machine',
      value: avgKDA.toFixed(2),
      description: 'Exceptional KDA',
      color: '#f2bf43'
    });
  } else if (avgKDA >= 3) {
    badges.push({
      icon: '🎯',
      title: 'Consistent',
      value: avgKDA.toFixed(2),
      description: 'Good KDA ratio',
      color: '#16b474'
    });
  }

  // CS Badge
  if (avgCS >= 200) {
    badges.push({
      icon: '💰',
      title: 'Farm God',
      value: Math.round(avgCS),
      description: 'CS per game',
      color: '#f2bf43'
    });
  } else if (avgCS >= 150) {
    badges.push({
      icon: '🌾',
      title: 'Good Farmer',
      value: Math.round(avgCS),
      description: 'CS per game',
      color: '#16b474'
    });
  }

  // Win Rate Badge
  if (winRate >= 60) {
    badges.push({
      icon: '🏆',
      title: 'Winner',
      value: `${winRate.toFixed(0)}%`,
      description: 'Win rate',
      color: '#f2bf43'
    });
  } else if (winRate >= 50) {
    badges.push({
      icon: '📈',
      title: 'Climbing',
      value: `${winRate.toFixed(0)}%`,
      description: 'Win rate',
      color: '#16b474'
    });
  }

  // Team Player Badge
  if (avgAssists >= 10) {
    badges.push({
      icon: '🤝',
      title: 'Team Player',
      value: avgAssists.toFixed(1),
      description: 'Assists per game',
      color: '#00d4e7'
    });
  }

  // Aggressive Badge
  if (avgKills >= 8) {
    badges.push({
      icon: '⚔️',
      title: 'Aggressive',
      value: avgKills.toFixed(1),
      description: 'Kills per game',
      color: '#e84057'
    });
  }

  // One Trick Badge
  if (champions.length > 0 && champions[0].gamesPlayed >= totalGames * 0.5) {
    badges.push({
      icon: '🎭',
      title: 'One Trick',
      value: champions[0].championName,
      description: `${((champions[0].gamesPlayed / totalGames) * 100).toFixed(0)}% games`,
      color: '#9d48e0'
    });
  }

  // Versatile Badge
  if (champions.length >= 5 && champions.slice(0, 5).every(c => c.gamesPlayed >= 2)) {
    badges.push({
      icon: '🎨',
      title: 'Versatile',
      value: `${champions.length}`,
      description: 'Champions played',
      color: '#00d4e7'
    });
  }

  // Hot Streak Badge
  const recentMatches = matches.slice(0, 5);
  const recentWins = recentMatches.filter(m => m.win).length;
  if (recentWins >= 4) {
    badges.push({
      icon: '🔥',
      title: 'Hot Streak',
      value: `${recentWins}/5`,
      description: 'Recent wins',
      color: '#fc7c00'
    });
  }

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Player Badges</h3>
      <div style={styles.badgesGrid}>
        {badges.map((badge, index) => (
          <div
            key={index}
            style={{
              ...styles.badge,
              borderColor: badge.color + '40',
              backgroundColor: badge.color + '10'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = badge.color;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = badge.color + '40';
            }}
          >
            <div style={styles.badgeIcon}>{badge.icon}</div>
            <div style={styles.badgeTitle}>{badge.title}</div>
            <div style={{ ...styles.badgeValue, color: badge.color }}>
              {badge.value}
            </div>
            <div style={styles.badgeDescription}>{badge.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}