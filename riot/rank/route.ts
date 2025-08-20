import { NextRequest, NextResponse } from 'next/server';
import { getRankedInfo } from '@/lib/riot-api';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const summonerId = searchParams.get('summonerId');

    if (!summonerId) {
      return NextResponse.json(
        { error: 'Missing summonerId parameter' },
        { status: 400 }
      );
    }

    const rankedInfo = await getRankedInfo(summonerId);

    return NextResponse.json(rankedInfo);
  } catch (error) {
    console.error('Error fetching ranked info:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch ranked information';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}