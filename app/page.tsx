'use client';

import { useState, useEffect } from 'react';
import OverviewDashboard from '@/components/OverviewDashboard';
import EnhancedMatchHistory from '@/components/EnhancedMatchHistory';
import EnhancedChampionStats from '@/components/EnhancedChampionStats';
import ActivityHeatmapStyled from '@/components/ActivityHeatmapStyled';
import PlayerBadgesStyled from '@/components/PlayerBadgesStyled';
import WinLossGridStyled from '@/components/WinLossGridStyled';
import RoleDistributionStyled from '@/components/RoleDistributionStyled';
import { Summoner, MatchSummary, ChampionStats, RankedInfo } from '@/lib/types';

// Default summoner to load
const DEFAULT_SUMMONER = {
  gameName: 'TON618',
  tagLine: '4337'
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0a0e1a',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  header: {
    backgroundColor: '#0f1923',
    borderBottom: '1px solid #1a2538',
    padding: '12px 0'
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#f2bf43'
  },
  searchForm: {
    flex: 1,
    maxWidth: '400px',
    margin: '0 16px'
  },
  searchInput: {
    width: '100%',
    height: '40px',
    padding: '0 16px',
    backgroundColor: '#162033',
    border: '1px solid #2a2d35',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '14px'
  },
  searchButton: {
    marginLeft: '8px',
    padding: '0 24px',
    height: '40px',
    backgroundColor: '#f2bf43',
    border: 'none',
    borderRadius: '8px',
    color: '#000000',
    fontWeight: '600',
    cursor: 'pointer'
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px 16px'
  },
  summonerCard: {
    backgroundColor: '#162033',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  profileIcon: {
    width: '80px',
    height: '80px',
    borderRadius: '12px'
  },
  summonerName: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: '4px'
  },
  tabs: {
    display: 'flex',
    gap: '32px',
    borderBottom: '2px solid #1a2538',
    marginBottom: '24px'
  },
  tab: {
    padding: '12px 0',
    background: 'none',
    border: 'none',
    color: '#9ca3b4',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer',
    position: 'relative' as const
  },
  activeTab: {
    color: '#f2bf43'
  },
  tabIndicator: {
    position: 'absolute' as const,
    bottom: '-2px',
    left: 0,
    right: 0,
    height: '2px',
    backgroundColor: '#f2bf43'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
    marginBottom: '24px'
  },
  statCard: {
    backgroundColor: '#162033',
    borderRadius: '12px',
    padding: '20px'
  },
  statLabel: {
    fontSize: '12px',
    color: '#596273',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    marginBottom: '8px'
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#ffffff'
  },
  statSubtext: {
    fontSize: '14px',
    color: '#9ca3b4',
    marginTop: '4px'
  },
  matchCard: {
    backgroundColor: '#162033',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  winCard: {
    backgroundColor: 'rgba(22, 180, 116, 0.1)',
    borderLeft: '4px solid #16b474'
  },
  lossCard: {
    backgroundColor: 'rgba(232, 64, 87, 0.1)',
    borderLeft: '4px solid #e84057'
  },
  championIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '8px'
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    color: '#ffffff'
  }
};

export default function Home() {
  const [summoner, setSummoner] = useState<Summoner | null>(null);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [championStats, setChampionStats] = useState<ChampionStats[]>([]);
  const [rankedInfo, setRankedInfo] = useState<RankedInfo[]>([]);
  const [searchInput, setSearchInput] = useState(`${DEFAULT_SUMMONER.gameName}#${DEFAULT_SUMMONER.tagLine}`);
  const [activeTab, setActiveTab] = useState('overview');
  
  const [loadingStates, setLoadingStates] = useState({
    summoner: true,
    matches: true,
    champions: true,
    ranked: true
  });
  
  const [errors, setErrors] = useState({
    summoner: null as string | null,
    matches: null as string | null,
    champions: null as string | null,
    ranked: null as string | null
  });

  const [isSearching, setIsSearching] = useState(false);

  const fetchSummonerData = async (gameName: string, tagLine: string) => {
    setIsSearching(true);
    setLoadingStates({
      summoner: true,
      matches: true,
      champions: true,
      ranked: true
    });
    setErrors({
      summoner: null,
      matches: null,
      champions: null,
      ranked: null
    });

    try {
      const summonerResponse = await fetch(`/api/riot/summoner?gameName=${gameName}&tagLine=${tagLine}`);
      if (!summonerResponse.ok) {
        const error = await summonerResponse.json();
        throw new Error(error.error || 'Failed to fetch summoner');
      }
      const summonerData = await summonerResponse.json();
      setSummoner(summonerData);
      setLoadingStates(prev => ({ ...prev, summoner: false }));

      if (!summonerData.puuid) {
        console.error('Invalid summoner data - missing puuid');
        setLoadingStates({
          summoner: false,
          matches: false,
          champions: false,
          ranked: false
        });
        return;
      }

      const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

      await delay(1000);
      const matchesPromise = fetch(`/api/riot/matches?puuid=${summonerData.puuid}&count=10`)
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            setErrors(prev => ({ ...prev, matches: data.error }));
            setMatches([]);
          } else {
            setMatches(Array.isArray(data) ? data : []);
          }
          setLoadingStates(prev => ({ ...prev, matches: false }));
        })
        .catch(err => {
          setErrors(prev => ({ ...prev, matches: err.message }));
          setLoadingStates(prev => ({ ...prev, matches: false }));
        });

      await delay(5000);
      const championsPromise = fetch(`/api/riot/champions?puuid=${summonerData.puuid}&count=20`)
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            setErrors(prev => ({ ...prev, champions: data.error }));
            setChampionStats([]);
          } else {
            setChampionStats(Array.isArray(data) ? data : []);
          }
          setLoadingStates(prev => ({ ...prev, champions: false }));
        })
        .catch(err => {
          setErrors(prev => ({ ...prev, champions: err.message }));
          setLoadingStates(prev => ({ ...prev, champions: false }));
        });

      await delay(5000);
      const rankedPromise = summonerData.id 
        ? fetch(`/api/riot/rank?summonerId=${summonerData.id}`)
            .then(res => res.json())
            .then(data => {
              setRankedInfo(Array.isArray(data) ? data : []);
              setLoadingStates(prev => ({ ...prev, ranked: false }));
            })
            .catch(err => {
              setErrors(prev => ({ ...prev, ranked: err.message }));
              setLoadingStates(prev => ({ ...prev, ranked: false }));
            })
        : Promise.resolve().then(() => {
            setRankedInfo([]);
            setLoadingStates(prev => ({ ...prev, ranked: false }));
          });

      await Promise.all([matchesPromise, championsPromise, rankedPromise]);
    } catch (error) {
      setErrors(prev => ({ 
        ...prev, 
        summoner: error instanceof Error ? error.message : 'Failed to fetch summoner data' 
      }));
      setLoadingStates({
        summoner: false,
        matches: false,
        champions: false,
        ranked: false
      });
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    fetchSummonerData(DEFAULT_SUMMONER.gameName, DEFAULT_SUMMONER.tagLine);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const [gameName, tagLine] = searchInput.split('#');
    if (gameName && tagLine) {
      fetchSummonerData(gameName.trim(), tagLine.trim());
    }
  };

  const soloQueue = rankedInfo.find(r => r.queueType === 'RANKED_SOLO_5x5');
  const totalGames = matches.length;
  const wins = matches.filter(m => m.win).length;
  const losses = totalGames - wins;
  const winRate = totalGames > 0 ? (wins / totalGames * 100).toFixed(1) : '0';
  const avgKDA = matches.length > 0 
    ? matches.reduce((acc, m) => acc + ((m.kills + m.assists) / Math.max(m.deaths, 1)), 0) / matches.length
    : 0;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>LoL Stats</div>
          
          <form onSubmit={handleSearch} style={styles.searchForm}>
            <div style={{ display: 'flex' }}>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search Summoner#TAG"
                style={styles.searchInput}
                disabled={isSearching}
              />
              <button
                type="submit"
                disabled={isSearching || !searchInput.includes('#')}
                style={{
                  ...styles.searchButton,
                  opacity: isSearching || !searchInput.includes('#') ? 0.5 : 1
                }}
              >
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          <div style={{ color: '#596273', fontSize: '14px' }}>
            Region: NA
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {summoner && (
          <>
            <div style={styles.summonerCard}>
              <img
                src={`https://ddragon.leagueoflegends.com/cdn/14.24.1/img/profileicon/${summoner.profileIconId}.png`}
                alt={summoner.gameName}
                style={styles.profileIcon}
              />
              <div style={{ flex: 1 }}>
                <div style={styles.summonerName}>
                  {summoner.gameName}
                  <span style={{ color: '#596273', fontSize: '20px', marginLeft: '8px' }}>
                    #{summoner.tagLine}
                  </span>
                </div>
                <div style={{ color: '#9ca3b4', fontSize: '14px' }}>
                  Level {summoner.summonerLevel}
                  {soloQueue && (
                    <span style={{ marginLeft: '16px', color: '#f2bf43' }}>
                      {soloQueue.tier} {soloQueue.rank}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={styles.tabs}>
              {['overview', 'matches', 'champions'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    ...styles.tab,
                    ...(activeTab === tab ? styles.activeTab : {})
                  }}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {activeTab === tab && <div style={styles.tabIndicator} />}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <>
                <div style={styles.statsGrid}>
                  <div style={styles.statCard}>
                    <div style={styles.statLabel}>Ranked Solo/Duo</div>
                    <div style={styles.statValue}>
                      {soloQueue ? `${soloQueue.tier} ${soloQueue.rank}` : 'Unranked'}
                    </div>
                    {soloQueue && (
                      <div style={styles.statSubtext}>
                        {soloQueue.leaguePoints} LP • {((soloQueue.wins / (soloQueue.wins + soloQueue.losses)) * 100).toFixed(0)}% WR
                      </div>
                    )}
                  </div>

                  <div style={styles.statCard}>
                    <div style={styles.statLabel}>Recent Win Rate</div>
                    <div style={styles.statValue}>{winRate}%</div>
                    <div style={styles.statSubtext}>
                      <span style={{ color: '#16b474' }}>{wins}W</span>{' '}
                      <span style={{ color: '#e84057' }}>{losses}L</span>
                    </div>
                  </div>

                  <div style={styles.statCard}>
                    <div style={styles.statLabel}>Average KDA</div>
                    <div style={styles.statValue}>{avgKDA.toFixed(2)}</div>
                    <div style={styles.statSubtext}>Last {totalGames} games</div>
                  </div>

                  {championStats.length > 0 && (
                    <div style={styles.statCard}>
                      <div style={styles.statLabel}>Most Played</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
                        <img
                          src={`https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/${championStats[0].championName}.png`}
                          alt={championStats[0].championName}
                          style={{ width: '40px', height: '40px', borderRadius: '8px' }}
                        />
                        <div>
                          <div style={{ color: '#ffffff', fontWeight: 'bold' }}>
                            {championStats[0].championName}
                          </div>
                          <div style={{ fontSize: '12px', color: '#9ca3b4' }}>
                            {championStats[0].gamesPlayed} games
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Fancy Visualization Components */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                  <PlayerBadgesStyled matches={matches} champions={championStats} />
                  <WinLossGridStyled matches={matches} />
                </div>

                <ActivityHeatmapStyled matches={matches} />
                
                <RoleDistributionStyled matches={matches} />

                <div style={{ ...styles.statCard, padding: '24px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
                    Recent Matches
                  </h3>
                  {matches.slice(0, 5).map((match, index) => (
                    <div
                      key={index}
                      style={{
                        ...styles.matchCard,
                        ...(match.win ? styles.winCard : styles.lossCard)
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={`https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/${match.championName}.png`}
                          alt={match.championName}
                          style={styles.championIcon}
                        />
                        <div>
                          <div style={{ fontWeight: '500', color: '#ffffff' }}>
                            {match.championName}
                          </div>
                          <div style={{ fontSize: '14px', color: '#9ca3b4' }}>
                            {match.gameMode}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: '500', color: '#ffffff' }}>
                            {match.kills}/{match.deaths}/{match.assists}
                          </div>
                          <div style={{ fontSize: '14px', color: '#9ca3b4' }}>
                            {((match.kills + match.assists) / Math.max(match.deaths, 1)).toFixed(1)} KDA
                          </div>
                        </div>
                        <div style={{
                          padding: '6px 16px',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '600',
                          backgroundColor: match.win ? '#16b474' : '#e84057',
                          color: match.win ? '#000000' : '#ffffff'
                        }}>
                          {match.win ? 'Victory' : 'Defeat'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'matches' && (
              <div style={styles.statCard}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
                  Match History
                </h2>
                <EnhancedMatchHistory
                  matches={matches}
                  loading={loadingStates.matches}
                  error={errors.matches}
                />
              </div>
            )}

            {activeTab === 'champions' && (
              <div style={styles.statCard}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
                  Champion Statistics
                </h2>
                <EnhancedChampionStats
                  champions={championStats}
                  loading={loadingStates.champions}
                  error={errors.champions}
                />
              </div>
            )}
          </>
        )}

        {loadingStates.summoner && !summoner && (
          <div style={styles.loading}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>Loading...</div>
              <div style={{ color: '#9ca3b4' }}>Fetching summoner data</div>
            </div>
          </div>
        )}

        {!summoner && !loadingStates.summoner && errors.summoner && (
          <div style={styles.loading}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px', color: '#e84057' }}>Error</div>
              <div style={{ color: '#9ca3b4' }}>{errors.summoner}</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}