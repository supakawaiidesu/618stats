'use client';

import { MatchSummary, ChampionStats } from '@/lib/types';

interface PlayerBadgesProps {
  matches: MatchSummary[];
  champions: ChampionStats[];
}

export default function PlayerBadges({ matches, champions }: PlayerBadgesProps) {
  // Analyze player behavior
  const analyzeBehavior = () => {
    const badges = [];
    
    if (matches.length === 0) return badges;

    // Calculate averages
    const avgCS = matches.reduce((sum, m) => sum + m.cs, 0) / matches.length;
    const avgKDA = matches.reduce((sum, m) => sum + m.kda, 0) / matches.length;
    const avgVisionScore = matches.reduce((sum, m) => sum + m.visionScore, 0) / matches.length;
    const avgDamage = matches.reduce((sum, m) => sum + m.damageDealt, 0) / matches.length;
    const winRate = (matches.filter(m => m.win).length / matches.length) * 100;
    
    // Recent form (last 5 games)
    const recentGames = matches.slice(0, 5);
    const recentWins = recentGames.filter(m => m.win).length;
    
    // Champion pool diversity
    const uniqueChampions = new Set(matches.map(m => m.championName)).size;
    
    // Good CSer
    if (avgCS > 150) {
      badges.push({
        id: 'good-cser',
        label: 'Farming Machine',
        description: `${avgCS.toFixed(0)} avg CS`,
        type: 'success',
        icon: '🌾'
      });
    }

    // KDA Player
    if (avgKDA >= 3) {
      badges.push({
        id: 'kda-player',
        label: 'KDA Player',
        description: `${avgKDA.toFixed(1)} avg KDA`,
        type: 'primary',
        icon: '⚔️'
      });
    }

    // Vision Control
    if (avgVisionScore > 20) {
      badges.push({
        id: 'vision-control',
        label: 'Vision Master',
        description: `${avgVisionScore.toFixed(0)} avg vision`,
        type: 'primary',
        icon: '👁️'
      });
    }

    // Damage Dealer
    if (avgDamage > 20000) {
      badges.push({
        id: 'damage-dealer',
        label: 'Heavy Hitter',
        description: `${(avgDamage / 1000).toFixed(0)}k avg damage`,
        type: 'danger',
        icon: '💥'
      });
    }

    // Win Streak
    if (recentWins >= 4) {
      badges.push({
        id: 'win-streak',
        label: 'On Fire',
        description: `${recentWins}/5 recent wins`,
        type: 'warning',
        icon: '🔥'
      });
    }

    // Consistent Player
    if (winRate >= 55 && matches.length >= 10) {
      badges.push({
        id: 'consistent',
        label: 'Consistent',
        description: `${winRate.toFixed(0)}% win rate`,
        type: 'success',
        icon: '📈'
      });
    }

    // One Trick Pony
    const mainChamp = champions[0];
    if (mainChamp && mainChamp.gamesPlayed >= matches.length * 0.4) {
      badges.push({
        id: 'one-trick',
        label: `${mainChamp.championName} Main`,
        description: `${mainChamp.gamesPlayed} games`,
        type: 'primary',
        icon: '🎯'
      });
    }

    // Versatile
    if (uniqueChampions >= 8) {
      badges.push({
        id: 'versatile',
        label: 'Versatile',
        description: `${uniqueChampions} champions`,
        type: 'primary',
        icon: '🎭'
      });
    }

    // Team Player (high assist ratio)
    const avgAssists = matches.reduce((sum, m) => sum + m.assists, 0) / matches.length;
    const avgKills = matches.reduce((sum, m) => sum + m.kills, 0) / matches.length;
    if (avgAssists > avgKills * 0.8) {
      badges.push({
        id: 'team-player',
        label: 'Team Player',
        description: `${avgAssists.toFixed(1)} avg assists`,
        type: 'success',
        icon: '🤝'
      });
    }

    // Early Surrenderer
    const earlySurrenders = matches.filter(m => m.gameDuration < 900).length;
    if (earlySurrenders >= matches.length * 0.2) {
      badges.push({
        id: 'early-surrender',
        label: 'Quick Games',
        description: 'Often early game focused',
        type: 'warning',
        icon: '⏱️'
      });
    }

    return badges;
  };

  const badges = analyzeBehavior();

  return (
    <div className="card h-full">
      <h3 className="text-lg font-semibold text-white mb-4">Player Traits</h3>
      
      {badges.length === 0 ? (
        <p className="text-gray-400 text-sm">Not enough data to determine traits</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
          {badges.slice(0, 6).map(badge => (
            <div
              key={badge.id}
              className={`badge badge-${badge.type} flex items-center p-3`}
            >
              <span className="text-lg mr-2">{badge.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs truncate">{badge.label}</p>
                <p className="text-xs opacity-80 truncate">{badge.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}