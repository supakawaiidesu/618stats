'use client';

import { MatchSummary } from '@/lib/types';

interface RoleDistributionProps {
  matches: MatchSummary[];
}

const ROLE_CONFIG = {
  TOP: { label: 'Top', icon: '🛡️', color: '#ffb31a' },
  JUNGLE: { label: 'Jungle', icon: '🌲', color: '#00c896' },
  MIDDLE: { label: 'Mid', icon: '⚡', color: '#5b4cfd' },
  BOTTOM: { label: 'ADC', icon: '🏹', color: '#ff4656' },
  UTILITY: { label: 'Support', icon: '💎', color: '#00d4e7' },
  NONE: { label: 'Other', icon: '❓', color: '#7c8091' },
};

export default function RoleDistribution({ matches }: RoleDistributionProps) {
  // Calculate role statistics
  const roleStats = () => {
    const stats = new Map<string, { games: number; wins: number }>();
    
    matches.forEach(match => {
      const role = match.teamPosition || 'NONE';
      const existing = stats.get(role) || { games: 0, wins: 0 };
      stats.set(role, {
        games: existing.games + 1,
        wins: existing.wins + (match.win ? 1 : 0)
      });
    });

    return Array.from(stats.entries())
      .map(([role, data]) => ({
        role,
        ...data,
        winRate: data.games > 0 ? (data.wins / data.games * 100) : 0,
        percentage: matches.length > 0 ? (data.games / matches.length * 100) : 0
      }))
      .sort((a, b) => b.games - a.games);
  };

  const roles = roleStats();
  const maxGames = Math.max(...roles.map(r => r.games), 1);

  return (
    <div className="card h-full">
      <h3 className="text-lg font-semibold text-white mb-4">Role Distribution</h3>
      
      {roles.length === 0 ? (
        <p className="text-gray-400 text-sm">No role data available</p>
      ) : (
        <>
          {/* Pie chart visualization */}
          <div className="flex justify-center mb-6">
            <div className="relative w-40 h-40">
              <svg className="w-40 h-40 transform -rotate-90">
                {(() => {
                  let cumulativePercentage = 0;
                  return roles.map((role, index) => {
                    const startAngle = (cumulativePercentage / 100) * 360;
                    const endAngle = ((cumulativePercentage + role.percentage) / 100) * 360;
                    cumulativePercentage += role.percentage;
                    
                    const start = polarToCartesian(80, 80, 60, startAngle);
                    const end = polarToCartesian(80, 80, 60, endAngle);
                    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
                    
                    const pathData = [
                      `M 80 80`,
                      `L ${start.x} ${start.y}`,
                      `A 60 60 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
                      'Z'
                    ].join(' ');
                    
                    return (
                      <path
                        key={index}
                        d={pathData}
                        fill={ROLE_CONFIG[role.role as keyof typeof ROLE_CONFIG]?.color || '#7c8091'}
                        opacity="0.8"
                        className="hover:opacity-100 transition-opacity cursor-pointer"
                      />
                    );
                  });
                })()}
              </svg>
              
              {/* Center stats */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-2xl font-bold text-white">{matches.length}</p>
                <p className="text-xs text-gray-400">Games</p>
              </div>
            </div>
          </div>

          {/* Role bars */}
          <div className="space-y-3">
            {roles.map(role => {
              const config = ROLE_CONFIG[role.role as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.NONE;
              return (
                <div key={role.role} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className={`role-icon role-${role.role.toLowerCase()}`}
                        style={{ background: `${config.color}20` }}
                      >
                        {config.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{config.label}</p>
                        <p className="text-xs text-gray-400">
                          {role.games} game{role.games !== 1 ? 's' : ''} • {role.winRate.toFixed(0)}% WR
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">{role.percentage.toFixed(0)}%</p>
                      <p className="text-xs text-gray-400">
                        <span className="text-green-400">{role.wins}W</span>
                        {' '}
                        <span className="text-red-400">{role.games - role.wins}L</span>
                      </p>
                    </div>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="progress-bar">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(role.games / maxGames) * 100}%`,
                        background: config.color
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// Helper function for pie chart
function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians)
  };
}