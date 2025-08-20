'use client';

import { Summoner, MatchSummary, ChampionStats, RankedInfo } from '@/lib/types';
import { getProfileIconUrl } from '@/lib/riot-api';

interface OverviewDashboardProps {
  summoner: Summoner | null;
  matches: MatchSummary[];
  champions: ChampionStats[];
  rankedInfo: RankedInfo[];
  loading: boolean;
}

const TIER_COLORS: { [key: string]: string } = {
  IRON: '#5c5c5c',
  BRONZE: '#8b5a3c', 
  SILVER: '#8fa3b0',
  GOLD: '#f0a500',
  PLATINUM: '#00c896',
  EMERALD: '#00d4e7',
  DIAMOND: '#576ae6',
  MASTER: '#9d48e0',
  GRANDMASTER: '#ff4656',
  CHALLENGER: '#f2bf43',
};

export default function OverviewDashboard({ 
  summoner, 
  matches, 
  champions, 
  rankedInfo, 
  loading 
}: OverviewDashboardProps) {
  
  if (loading || !summoner) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-[#162033] rounded-lg h-32 animate-pulse"></div>
          <div className="bg-[#162033] rounded-lg h-32 animate-pulse"></div>
          <div className="bg-[#162033] rounded-lg h-32 animate-pulse"></div>
        </div>
      </div>
    );
  }

  const soloQueue = rankedInfo.find(r => r.queueType === 'RANKED_SOLO_5x5');
  const flexQueue = rankedInfo.find(r => r.queueType === 'RANKED_FLEX_SR');
  
  // Calculate stats
  const totalGames = matches.length;
  const wins = matches.filter(m => m.win).length;
  const losses = totalGames - wins;
  const winRate = totalGames > 0 ? (wins / totalGames * 100).toFixed(1) : '0';
  
  // Calculate average KDA
  const avgKDA = matches.length > 0 
    ? matches.reduce((acc, m) => acc + ((m.kills + m.assists) / Math.max(m.deaths, 1)), 0) / matches.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Solo/Duo Rank */}
        <div className="bg-[#162033] rounded-lg p-5">
          <div className="text-xs text-[#596273] uppercase tracking-wider mb-2">Ranked Solo/Duo</div>
          {soloQueue ? (
            <>
              <div className="text-2xl font-bold" style={{ color: TIER_COLORS[soloQueue.tier] }}>
                {soloQueue.tier} {soloQueue.rank}
              </div>
              <div className="text-sm text-[#9ca3b4] mt-1">
                {soloQueue.leaguePoints} LP • {((soloQueue.wins / (soloQueue.wins + soloQueue.losses)) * 100).toFixed(0)}% WR
              </div>
            </>
          ) : (
            <div className="text-2xl font-bold text-[#596273]">Unranked</div>
          )}
        </div>

        {/* Win Rate */}
        <div className="bg-[#162033] rounded-lg p-5">
          <div className="text-xs text-[#596273] uppercase tracking-wider mb-2">Recent Win Rate</div>
          <div className="text-2xl font-bold text-white">{winRate}%</div>
          <div className="text-sm text-[#9ca3b4] mt-1">
            <span className="text-[#16b474]">{wins}W</span> <span className="text-[#e84057]">{losses}L</span>
          </div>
        </div>

        {/* KDA */}
        <div className="bg-[#162033] rounded-lg p-5">
          <div className="text-xs text-[#596273] uppercase tracking-wider mb-2">Average KDA</div>
          <div className="text-2xl font-bold text-white">{avgKDA.toFixed(2)}</div>
          <div className="text-sm text-[#9ca3b4] mt-1">Last {totalGames} games</div>
        </div>

        {/* Main Champion */}
        {champions.length > 0 && (
          <div className="bg-[#162033] rounded-lg p-5">
            <div className="text-xs text-[#596273] uppercase tracking-wider mb-2">Most Played</div>
            <div className="flex items-center space-x-3">
              <img
                src={`https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/${champions[0].championName}.png`}
                alt={champions[0].championName}
                className="w-10 h-10 rounded"
              />
              <div>
                <div className="font-bold text-white">{champions[0].championName}</div>
                <div className="text-sm text-[#9ca3b4]">{champions[0].gamesPlayed} games</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Matches */}
      <div className="bg-[#162033] rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Matches</h3>
        <div className="space-y-2">
          {matches.slice(0, 5).map((match, index) => (
            <div key={index} className={`flex items-center justify-between p-3 rounded ${
              match.win ? 'bg-[#16b474]/10' : 'bg-[#e84057]/10'
            }`}>
              <div className="flex items-center space-x-3">
                <img
                  src={`https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/${match.championName}.png`}
                  alt={match.championName}
                  className="w-10 h-10 rounded"
                />
                <div>
                  <div className="font-medium text-white">{match.championName}</div>
                  <div className="text-sm text-[#9ca3b4]">{match.gameMode}</div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="font-medium text-white">
                    {match.kills}/{match.deaths}/{match.assists}
                  </div>
                  <div className="text-sm text-[#9ca3b4]">
                    {((match.kills + match.assists) / Math.max(match.deaths, 1)).toFixed(1)} KDA
                  </div>
                </div>
                <div className={`px-3 py-1 rounded text-sm font-medium ${
                  match.win ? 'bg-[#16b474] text-black' : 'bg-[#e84057] text-white'
                }`}>
                  {match.win ? 'Victory' : 'Defeat'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Champions */}
      {champions.length > 0 && (
        <div className="bg-[#162033] rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Champion Pool</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {champions.slice(0, 10).map((champion) => (
              <div key={champion.championName} className="text-center">
                <div className="relative">
                  <img
                    src={`https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/${champion.championName}.png`}
                    alt={champion.championName}
                    className="w-full rounded-lg"
                  />
                  <div className={`absolute top-1 right-1 px-2 py-0.5 rounded text-xs font-bold ${
                    champion.winRate >= 60 ? 'bg-[#16b474]' : 
                    champion.winRate >= 50 ? 'bg-[#f2bf43]' : 
                    'bg-[#e84057]'
                  } text-black`}>
                    {champion.winRate}%
                  </div>
                </div>
                <p className="text-sm font-medium text-white mt-2">{champion.championName}</p>
                <p className="text-xs text-[#9ca3b4]">{champion.gamesPlayed} games</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}