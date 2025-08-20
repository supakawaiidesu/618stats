import { NextRequest, NextResponse } from 'next/server';
import { getChampionStats } from '@/lib/riot-api';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const puuid = searchParams.get('puuid');
    const count = searchParams.get('count');

    if (!puuid) {
      return NextResponse.json(
        { error: 'Missing puuid parameter' },
        { status: 400 }
      );
    }

    const matchCount = count ? parseInt(count, 10) : 50;
    const championStats = await getChampionStats(puuid, matchCount);

    return NextResponse.json(championStats);
  } catch (error) {
    console.error('Error fetching champion stats:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch champion statistics';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}