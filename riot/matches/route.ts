import { NextRequest, NextResponse } from 'next/server';
import { getMatchHistory } from '@/lib/riot-api';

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

    const matchCount = count ? parseInt(count, 10) : 20;
    const matches = await getMatchHistory(puuid, matchCount);

    return NextResponse.json(matches);
  } catch (error) {
    console.error('Error fetching matches:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch match history';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}