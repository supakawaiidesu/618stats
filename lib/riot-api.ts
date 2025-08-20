import { Account, Summoner, RankedInfo, Match, MatchSummary, ChampionStats, Participant } from './types';

const RIOT_API_KEY = process.env.RIOT_API_KEY;
const AMERICAS_BASE_URL = 'https://americas.api.riotgames.com';
const NA1_BASE_URL = 'https://na1.api.riotgames.com';

const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 60000; // 1 minute cache

async function fetchWithCache(url: string, cacheKey: string) {
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const response = await fetch(url, {
    headers: {
      'X-Riot-Token': RIOT_API_KEY || '',
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Summoner not found');
    }
    if (response.status === 403) {
      throw new Error('Invalid API key. Please check your Riot API key.');
    }
    if (response.status === 429) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  cache.set(cacheKey, { data, timestamp: Date.now() });
  return data;
}

export async function getAccountByRiotId(gameName: string, tagLine: string): Promise<Account> {
  const url = `${AMERICAS_BASE_URL}/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
  const cacheKey = `account-${gameName}-${tagLine}`;
  return fetchWithCache(url, cacheKey);
}

export async function getSummonerByPuuid(puuid: string): Promise<Summoner> {
  const url = `${NA1_BASE_URL}/lol/summoner/v4/summoners/by-puuid/${puuid}`;
  const cacheKey = `summoner-${puuid}`;
  const summoner = await fetchWithCache(url, cacheKey);
  return summoner;
}

export async function getRankedInfo(summonerId: string): Promise<RankedInfo[]> {
  const url = `${NA1_BASE_URL}/lol/league/v4/entries/by-summoner/${summonerId}`;
  const cacheKey = `ranked-${summonerId}`;
  return fetchWithCache(url, cacheKey);
}

export async function getMatchIds(puuid: string, count: number = 20): Promise<string[]> {
  const url = `${AMERICAS_BASE_URL}/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=${count}`;
  const cacheKey = `matchIds-${puuid}-${count}`;
  return fetchWithCache(url, cacheKey);
}

export async function getMatch(matchId: string): Promise<Match> {
  const url = `${AMERICAS_BASE_URL}/lol/match/v5/matches/${matchId}`;
  const cacheKey = `match-${matchId}`;
  return fetchWithCache(url, cacheKey);
}

export async function getMatchHistory(puuid: string, count: number = 20): Promise<MatchSummary[]> {
  const matchIds = await getMatchIds(puuid, count);
  
  // Process matches sequentially with delays to avoid rate limiting
  const matches: Match[] = [];
  
  for (let i = 0; i < matchIds.length; i++) {
    const match = await getMatch(matchIds[i]);
    matches.push(match);
    
    // Add delay between each request (2 seconds for demo key)
    if (i < matchIds.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  return matches.map(match => {
    const participant = match.info.participants.find(p => p.puuid === puuid);
    if (!participant) return null;

    const kda = participant.deaths === 0 
      ? (participant.kills + participant.assists) 
      : (participant.kills + participant.assists) / participant.deaths;

    return {
      matchId: match.metadata.matchId,
      gameMode: match.info.gameMode,
      gameDuration: match.info.gameDuration,
      gameCreation: match.info.gameCreation,
      championName: participant.championName,
      championId: participant.championId,
      kills: participant.kills,
      deaths: participant.deaths,
      assists: participant.assists,
      win: participant.win,
      kda: Math.round(kda * 100) / 100,
      cs: participant.totalMinionsKilled + participant.neutralMinionsKilled,
      visionScore: participant.visionScore,
      goldEarned: participant.goldEarned,
      damageDealt: participant.totalDamageDealtToChampions,
      damageTaken: participant.totalDamageTaken,
      teamPosition: participant.teamPosition,
    };
  }).filter(Boolean) as MatchSummary[];
}

export async function getChampionStats(puuid: string, matchCount: number = 50): Promise<ChampionStats[]> {
  const matchIds = await getMatchIds(puuid, matchCount);
  
  // Process matches sequentially with delays to avoid rate limiting
  const matches: Match[] = [];
  
  for (let i = 0; i < matchIds.length; i++) {
    const match = await getMatch(matchIds[i]);
    matches.push(match);
    
    // Add delay between each request (2 seconds for demo key)
    if (i < matchIds.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  const championMap = new Map<string, {
    games: Participant[];
    wins: number;
    losses: number;
  }>();

  matches.forEach(match => {
    const participant = match.info.participants.find(p => p.puuid === puuid);
    if (!participant) return;

    const stats = championMap.get(participant.championName) || {
      games: [],
      wins: 0,
      losses: 0,
    };

    stats.games.push(participant);
    if (participant.win) {
      stats.wins++;
    } else {
      stats.losses++;
    }

    championMap.set(participant.championName, stats);
  });

  return Array.from(championMap.entries())
    .map(([championName, stats]) => {
      const gamesPlayed = stats.games.length;
      const totalKills = stats.games.reduce((sum, p) => sum + p.kills, 0);
      const totalDeaths = stats.games.reduce((sum, p) => sum + p.deaths, 0);
      const totalAssists = stats.games.reduce((sum, p) => sum + p.assists, 0);

      const avgKDA = totalDeaths === 0 
        ? totalKills + totalAssists
        : (totalKills + totalAssists) / totalDeaths;

      return {
        championName,
        championId: stats.games[0].championId,
        gamesPlayed,
        wins: stats.wins,
        losses: stats.losses,
        winRate: Math.round((stats.wins / gamesPlayed) * 100),
        averageKills: Math.round((totalKills / gamesPlayed) * 10) / 10,
        averageDeaths: Math.round((totalDeaths / gamesPlayed) * 10) / 10,
        averageAssists: Math.round((totalAssists / gamesPlayed) * 10) / 10,
        averageKDA: Math.round(avgKDA * 100) / 100,
      };
    })
    .sort((a, b) => b.gamesPlayed - a.gamesPlayed);
}

export function getChampionImageUrl(championName: string): string {
  // Format champion name for URL (handle special cases)
  const formattedName = championName
    .replace(/['\s]/g, '')
    .replace(/&/g, '')
    .replace(/\./g, '');
  
  return `https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/${formattedName}.png`;
}

export function getProfileIconUrl(iconId: number): string {
  return `https://ddragon.leagueoflegends.com/cdn/14.24.1/img/profileicon/${iconId}.png`;
}

export function getRankedEmblemUrl(tier: string): string {
  const tierLower = tier.toLowerCase();
  return `/ranked-emblems/${tierLower}.png`;
}

export function formatGameDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function getTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const minutes = Math.floor(diff / (1000 * 60));
  return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
}