'use client';

import { Summoner } from '@/lib/types';
import { getProfileIconUrl } from '@/lib/riot-api';

interface PlayerProfileProps {
  summoner: Summoner | null;
  loading: boolean;
  error: string | null;
}

export default function PlayerProfile({ summoner, loading, error }: PlayerProfileProps) {
  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
        <div className="flex items-center space-x-4">
          <div className="w-24 h-24 bg-gray-700 rounded-lg"></div>
          <div className="flex-1">
            <div className="h-8 bg-gray-700 rounded w-48 mb-2"></div>
            <div className="h-6 bg-gray-700 rounded w-32"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 text-red-400">
        <p className="font-semibold">Error loading summoner</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  if (!summoner) {
    return null;
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <img
            src={getProfileIconUrl(summoner.profileIconId)}
            alt={`${summoner.gameName} profile icon`}
            className="w-24 h-24 rounded-lg border-2 border-gray-700"
          />
          <div className="absolute -bottom-2 -right-2 bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded">
            {summoner.summonerLevel}
          </div>
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">
            {summoner.gameName}
            <span className="text-gray-400 ml-1">#{summoner.tagLine}</span>
          </h1>
          <p className="text-gray-400 mt-1">Level {summoner.summonerLevel}</p>
        </div>
      </div>
    </div>
  );
}