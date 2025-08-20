'use client';

import { MatchSummary } from '@/lib/types';

interface RoleDistributionProps {
  matches: MatchSummary[];
}

const ROLE_CONFIG = {
  TOP: { label: 'Top', icon: '🛡️', color: '#ffb31a' },
  JUNGLE: { label: 'Jungle', icon: '🌲', color: '#16b474' },
  MIDDLE: { label: 'Mid', icon: '⚡', color: '#5b4cfd' },
  BOTTOM: { label: 'ADC', icon: '🏹', color: '#e84057' },
  UTILITY: { label: 'Support', icon: '💎', color: '#00d4e7' },
  NONE: { label: 'Other', icon: '❓', color: '#596273' },
};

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
  pieContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '24px'
  },
  centerStats: {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    textAlign: 'center' as const
  },
  centerValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#ffffff'
  },
  centerLabel: {
    fontSize: '11px',
    color: '#9ca3b4'
  },
  rolesList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px'
  },
  roleItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px',
    backgroundColor: '#1a2538',
    borderRadius: '8px',
    transition: 'all 0.2s ease'
  },
  roleInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  roleIcon: {
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    fontSize: '20px'
  },
  roleText: {
    display: 'flex',
    flexDirection: 'column' as const
  },
  roleName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff'
  },
  roleStats: {
    fontSize: '12px',
    color: '#9ca3b4'
  },
  roleRight: {
    textAlign: 'right' as const
  },
  rolePercentage: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#ffffff'
  },
  roleWinRate: {
    fontSize: '12px',
    color: '#9ca3b4'
  },
  progressBar: {
    height: '4px',
    backgroundColor: '#0f1923',
    borderRadius: '2px',
    marginTop: '8px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.5s ease'
  }
};

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians)
  };
}

export default function RoleDistributionStyled({ matches }: RoleDistributionProps) {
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
    <div style={styles.card}>
      <h3 style={styles.title}>Role Distribution</h3>
      
      {roles.length === 0 ? (
        <p style={{ color: '#9ca3b4', fontSize: '14px' }}>No role data available</p>
      ) : (
        <>
          {/* Pie chart */}
          <div style={styles.pieContainer}>
            <div style={{ position: 'relative', width: '160px', height: '160px' }}>
              <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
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
                        fill={ROLE_CONFIG[role.role as keyof typeof ROLE_CONFIG]?.color || '#596273'}
                        opacity="0.9"
                        style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.9'}
                      />
                    );
                  });
                })()}
              </svg>
              
              <div style={styles.centerStats}>
                <div style={styles.centerValue}>{matches.length}</div>
                <div style={styles.centerLabel}>Games</div>
              </div>
            </div>
          </div>

          {/* Role list */}
          <div style={styles.rolesList}>
            {roles.map(role => {
              const config = ROLE_CONFIG[role.role as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.NONE;
              return (
                <div
                  key={role.role}
                  style={styles.roleItem}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#1e2a3d';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#1a2538';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={styles.roleInfo}>
                    <div
                      style={{
                        ...styles.roleIcon,
                        backgroundColor: config.color + '20'
                      }}
                    >
                      {config.icon}
                    </div>
                    <div style={styles.roleText}>
                      <div style={styles.roleName}>{config.label}</div>
                      <div style={styles.roleStats}>
                        {role.games} game{role.games !== 1 ? 's' : ''} • {role.winRate.toFixed(0)}% WR
                      </div>
                    </div>
                  </div>
                  
                  <div style={styles.roleRight}>
                    <div style={styles.rolePercentage}>{role.percentage.toFixed(0)}%</div>
                    <div style={styles.roleWinRate}>
                      <span style={{ color: '#16b474' }}>{role.wins}W</span>{' '}
                      <span style={{ color: '#e84057' }}>{role.games - role.wins}L</span>
                    </div>
                  </div>
                  
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
                    <div style={styles.progressBar}>
                      <div
                        style={{
                          ...styles.progressFill,
                          width: `${(role.games / maxGames) * 100}%`,
                          backgroundColor: config.color
                        }}
                      />
                    </div>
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