'use client';

import { MatchSummary } from '@/lib/types';

interface PerformanceStatsProps {
  matches: MatchSummary[];
}

export default function PerformanceStats({ matches }: PerformanceStatsProps) {
  if (matches.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
        <p className="text-gray-400 text-sm">No data available</p>
      </div>
    );
  }

  // Calculate all statistics
  const stats = {
    avgKills: matches.reduce((sum, m) => sum + m.kills, 0) / matches.length,
    avgDeaths: matches.reduce((sum, m) => sum + m.deaths, 0) / matches.length,
    avgAssists: matches.reduce((sum, m) => sum + m.assists, 0) / matches.length,
    avgCS: matches.reduce((sum, m) => sum + m.cs, 0) / matches.length,
    avgCSPerMin: matches.reduce((sum, m) => sum + (m.cs / (m.gameDuration / 60)), 0) / matches.length,
    avgVision: matches.reduce((sum, m) => sum + m.visionScore, 0) / matches.length,
    avgDamage: matches.reduce((sum, m) => sum + m.damageDealt, 0) / matches.length,
    avgGold: matches.reduce((sum, m) => sum + m.goldEarned, 0) / matches.length,
    winRate: (matches.filter(m => m.win).length / matches.length) * 100,
  };

  const avgKDA = stats.avgDeaths === 0 ? stats.avgKills + stats.avgAssists : (stats.avgKills + stats.avgAssists) / stats.avgDeaths;

  // Define performance metrics with ratings
  const metrics = [
    {
      label: 'KDA',
      value: avgKDA.toFixed(2),
      max: 5,
      current: Math.min(avgKDA, 5),
      color: avgKDA >= 3 ? '#00c896' : avgKDA >= 2 ? '#ffb31a' : '#ff4656',
      icon: '⚔️'
    },
    {
      label: 'CS/min',
      value: stats.avgCSPerMin.toFixed(1),
      max: 10,
      current: Math.min(stats.avgCSPerMin, 10),
      color: stats.avgCSPerMin >= 7 ? '#00c896' : stats.avgCSPerMin >= 5 ? '#ffb31a' : '#ff4656',
      icon: '🌾'
    },
    {
      label: 'Vision',
      value: stats.avgVision.toFixed(0),
      max: 40,
      current: Math.min(stats.avgVision, 40),
      color: stats.avgVision >= 25 ? '#00c896' : stats.avgVision >= 15 ? '#ffb31a' : '#ff4656',
      icon: '👁️'
    },
    {
      label: 'Damage/min',
      value: (stats.avgDamage / (matches[0]?.gameDuration / 60 || 1) / 1000).toFixed(1) + 'k',
      max: 1500,
      current: Math.min(stats.avgDamage / (matches[0]?.gameDuration / 60 || 1), 1500),
      color: stats.avgDamage >= 20000 ? '#00c896' : stats.avgDamage >= 15000 ? '#ffb31a' : '#ff4656',
      icon: '💥'
    },
    {
      label: 'Gold/min',
      value: Math.round(stats.avgGold / (matches[0]?.gameDuration / 60 || 1)),
      max: 500,
      current: Math.min(stats.avgGold / (matches[0]?.gameDuration / 60 || 1), 500),
      color: stats.avgGold >= 12000 ? '#00c896' : stats.avgGold >= 10000 ? '#ffb31a' : '#ff4656',
      icon: '💰'
    },
    {
      label: 'Win Rate',
      value: stats.winRate.toFixed(0) + '%',
      max: 100,
      current: stats.winRate,
      color: stats.winRate >= 55 ? '#00c896' : stats.winRate >= 50 ? '#ffb31a' : '#ff4656',
      icon: '🏆'
    }
  ];

  return (
    <div className="card h-full">
      <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
      
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {metrics.map((metric, index) => (
          <div key={index} className="stat-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{metric.icon}</span>
                <p className="text-xs text-gray-400">{metric.label}</p>
              </div>
              <p className="text-lg font-bold text-white">{metric.value}</p>
            </div>
            
            {/* Progress bar */}
            <div className="progress-bar h-2">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${(metric.current / metric.max) * 100}%`,
                  background: metric.color
                }}
              />
            </div>
            
            {/* Rating */}
            <div className="flex justify-end mt-2">
              <span 
                className="text-xs font-semibold px-2 py-0.5 rounded"
                style={{ 
                  background: `${metric.color}20`,
                  color: metric.color
                }}
              >
                {metric.current / metric.max >= 0.7 ? 'Excellent' :
                 metric.current / metric.max >= 0.5 ? 'Good' :
                 metric.current / metric.max >= 0.3 ? 'Average' : 'Needs Work'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Score breakdown */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-white">
              {stats.avgKills.toFixed(1)}<span className="text-gray-400 text-lg">/</span>
              {stats.avgDeaths.toFixed(1)}<span className="text-gray-400 text-lg">/</span>
              {stats.avgAssists.toFixed(1)}
            </p>
            <p className="text-xs text-gray-400 mt-1">Average KDA</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.avgCS.toFixed(0)}</p>
            <p className="text-xs text-gray-400 mt-1">Average CS</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{(stats.avgDamage / 1000).toFixed(0)}k</p>
            <p className="text-xs text-gray-400 mt-1">Average Damage</p>
          </div>
        </div>
      </div>
    </div>
  );
}