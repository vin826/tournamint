import { NextRequest, NextResponse } from 'next/server';
import { generateTournamentName } from '@/services/geminiService';

export async function POST(req: NextRequest) {
  try {
    const { gameName } = await req.json();

    if (!gameName || typeof gameName !== 'string') {
      return NextResponse.json({ error: 'gameName is required and must be a string' }, { status: 400 });
    }

    const names = await generateTournamentName(gameName);
    return NextResponse.json({ names });
    
  } catch (error) {
    console.error("Error in generate-name API route:", error);
    return NextResponse.json({ error: 'Failed to generate tournament name' }, { status: 500 });
  }
}
