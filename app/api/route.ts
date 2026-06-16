import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { matchId, playerId, selectedTeam } = await request.json();

    // 1. Fetch match data safely
    const { data: match, error: matchError } = await supabase
      .from('matches')
      .select('kickoff_time')
      .eq('id', matchId)
      .single();

    // Fix: Handle the scenario where the match is missing or null
    if (matchError || !match) {
      return NextResponse.json({ error: 'Match not found in database.' }, { status: 404 });
    }

    const kickoff = new Date(match.kickoff_time);
    const now = new Date();
    const deadline = new Date(kickoff.getTime() - 30 * 60000);

    if (now >= deadline) {
      return NextResponse.json({ error: 'Deadline passed! Match is locked.' }, { status: 403 });
    }

    // 2. Insert or update the bet
    const { error } = await supabase
      .from('bets')
      .upsert(
        { match_id: matchId, player_id: playerId, selected_team: selectedTeam }, 
        { onConflict: 'match_id, player_id' }
      );

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to cast vote.' }, { status: 500 });
  }
}