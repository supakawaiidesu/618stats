'use client';

import { Summoner, RankedInfo, MatchSummary } from '@/lib/types';
import { getProfileIconUrl } from '@/lib/riot-api';

interface PlayerCardProps {
  summoner: Summoner | null;
  rankedInfo: RankedInfo[];
  recentMatches: MatchSummary[];
  loading: boolean;
}

const TIER_COLORS: { [key: string]: string } = {
  IRON: 'from-gray-600 to-gray-700',
  BRONZE: 'from-orange-700 to-orange-800',
  SILVER: 'from-gray-400 to-gray-500',
  GOLD: 'from-yellow-500 to-yellow-600',
  PLATINUM: 'from-cyan-400 to-cyan-500',
  EMERALD: 'from-emerald-500 to-emerald-600',
  DIAMOND: 'from-purple-400 to-purple-500',
  MASTER: 'from-purple-600 to-pink-600',
  GRANDMASTER: 'from-red-600 to-red-700',
  CHALLENGER: 'from-yellow-600 to-red-600',
};

export default function PlayerCard({ summoner, rankedInfo, recentMatches, loading }: PlayerCardProps) {
  if (loading || !summoner) {
    return (
      <div className="glass rounded-xl p-6 animate-pulse">
        <div className="flex items-start space-x-6">
          <div className="w-28 h-28 bg-gray-700 rounded-xl"></div>
          <div className="flex-1">
            <div className="h-8 bg-gray-700 rounded w-48 mb-3"></div>
            <div className="h-5 bg-gray-700 rounded w-32 mb-4"></div>
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const recentGames = recentMatches.slice(0, 20);
  const wins = recentGames.filter(m => m.win).length;
  const losses = recentGames.length - wins;
  const winRate = recentGames.length > 0 ? (wins / recentGames.length) * 100 : 0;
  
  const avgKills = recentGames.reduce((sum, m) => sum + m.kills, 0) / (recentGames.length || 1);
  const avgDeaths = recentGames.reduce((sum, m) => sum + m.deaths, 0) / (recentGames.length || 1);
  const avgAssists = recentGames.reduce((sum, m) => sum + m.assists, 0) / (recentGames.length || 1);
  const avgKDA = avgDeaths === 0 ? avgKills + avgAssists : (avgKills + avgAssists) / avgDeaths;

  const soloQueue = rankedInfo.find(r => r.queueType === 'RANKED_SOLO_5x5');

  return (
    <div className="glass rounded-xl p-6 card-hover animate-slide-up">
      <div className="flex items-start space-x-6">
        {/* Profile Icon with Level */}
        <div className="relative">
          <div className="w-28 h-28 rounded-xl overflow-hidden border-2 border-white/10">
            <img
              src={getProfileIconUrl(summoner.profileIconId)}
              alt={summoner.gameName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-bold px-3 py-1 rounded-full">
            {summoner.summonerLevel}
          </div>
        </div>

        {/* Player Info */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-white mb-1">
                {summoner.gameName}
                <span className="text-gray-400 text-xl ml-2">#{summoner.tagLine}</span>
              </h2>
              {soloQueue && (
                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-gradient-to-r ${TIER_COLORS[soloQueue.tier] || 'from-gray-600 to-gray-700'}`}>
                  <span className="text-white font-bold text-sm">
                    {soloQueue.tier} {soloQueue.rank}
                  </span>
                  <span className="text-white/80 text-sm">{soloQueue.leaguePoints} LP</span>
                </div>
              )}
            </div>
            
            {/* Performance Badge */}
            {winRate >= 60 && (
              <div className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-lg">
                <span className="text-green-400 font-medium text-sm">🔥 Hot Streak</span>
              </div>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <p className="text-gray-400 text-xs mb-1">Win Rate</p>
              <p className={`text-2xl font-bold ${winRate >= 50 ? 'text-green-400' : 'text-red-400'}`}>
                {winRate.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-400">{wins}W {losses}L</p>
            </div>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <p className="text-gray-400 text-xs mb-1">KDA</p>
              <p className={`text-2xl font-bold ${avgKDA >= 3 ? 'text-green-400' : avgKDA >= 2 ? 'text-yellow-400' : 'text-red-400'}`}>
                {avgKDA.toFixed(2)}
              </p>
              <p className="text-xs text-gray-400">
                {avgKills.toFixed(1)}/{avgDeaths.toFixed(1)}/{avgAssists.toFixed(1)}
              </p>
            </div>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <p className="text-gray-400 text-xs mb-1">Recent Form</p>
              <div className="flex space-x-1 mt-2">
                {recentMatches.slice(0, 5).map((match, i) => (
                  <div
                    key={i}
                    className={`w-2 h-6 rounded-sm ${match.win ? 'bg-green-500' : 'bg-red-500'}`}
                    title={match.win ? 'Victory' : 'Defeat'}
                  />
                ))}
              </div>
            </div>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <p className="text-gray-400 text-xs mb-1">Games Today</p>
              <p className="text-2xl font-bold text-white">
                {recentMatches.filter(m => {
                  const today = new Date();
                  const matchDate = new Date(m.gameCreation);
                  return matchDate.toDateString() === today.toDateString();
                }).length}
              </p>
              <p className="text-xs text-gray-400">Matches</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}