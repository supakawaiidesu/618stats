import { NextRequest, NextResponse } from 'next/server';
import { getAccountByRiotId, getSummonerByPuuid } from '@/lib/riot-api';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const gameName = searchParams.get('gameName');
    const tagLine = searchParams.get('tagLine');

    if (!gameName || !tagLine) {
      return NextResponse.json(
        { error: 'Missing gameName or tagLine parameters' },
        { status: 400 }
      );
    }

    // First get the account to get the PUUID
    const account = await getAccountByRiotId(gameName, tagLine);
    console.log('Account data:', account);
    
    // Then get the summoner info using the PUUID
    const summoner = await getSummonerByPuuid(account.puuid);
    console.log('Summoner data from API:', summoner);

    // Combine the data
    const combinedData = {
      ...summoner,
      gameName: account.gameName,
      tagLine: account.tagLine,
      puuid: account.puuid, // Ensure puuid is included
    };
    
    console.log('Combined data:', combinedData);

    return NextResponse.json(combinedData);
  } catch (error) {
    console.error('Error fetching summoner:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch summoner data';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}