import { supabase } from '@/lib/supabase';
import ClientDashboard from './ClientDashboard';

export const revalidate = 0; // Forces dynamic rendering on every request

export default async function Page({ 
  searchParams 
}: { 
  searchParams: Promise<{ [key: string]: string | string[] | undefined }> 
}) {
  // 1. Unwrap the searchParams safely
  const params = await searchParams;
  const token = typeof params.u === 'string' ? params.u : '';

  // 2. Fetch Core Data with bulletproof fallbacks (|| [])
  const { data: playersData } = await supabase.from('players').select('*');
  const { data: matchesData } = await supabase.from('matches').select('*').order('kickoff_time', { ascending: true });
  const { data: betsData } = await supabase.from('bets').select('*');

  const players = playersData || [];
  const matches = matchesData || [];
  const bets = betsData || [];

  // 3. Identify Current User or Guest
  const currentUser = players.find(p => p.token === token) || { id: 0, name: 'Guest' };
  const isGuest = currentUser.name === 'Guest';

  // 4. Process Logic: Calculate Earnings & Payouts
  const processedPlayers = players.map(p => ({ ...p, earnings: 0, wins: 0, totalPlayed: 0 }));
  const completedMatches = matches.filter(m => m.winner);

  // Sort chronologically for accurate calculations based on completed sequences
  completedMatches.sort((a, b) => new Date(a.kickoff_time).getTime() - new Date(b.kickoff_time).getTime());

  completedMatches.forEach(match => {
    const matchBets = bets.filter(b => b.match_id === match.id);
    const totalPlayersThisMatch = players.length; // Everyone is counted to allow forfeits
    const pot = totalPlayersThisMatch * 100;

    const winners = matchBets.filter(b => b.selected_team === match.winner);
    const winnerCount = winners.length;

    // Calculate payouts exactly like the previous tournament
    const payoutPerWinner = (winnerCount > 0 && winnerCount < totalPlayersThisMatch) 
      ? Math.floor((pot / winnerCount) - 100) 
      : 0;

    processedPlayers.forEach(player => {
      const playerBet = matchBets.find(b => b.player_id === player.id);
      player.totalPlayed += 1;
      
      if (playerBet?.selected_team === match.winner) {
        player.earnings += payoutPerWinner;
        player.wins += 1;
      } else {
        // Forfeit or wrong choice loses 100
        player.earnings -= 100;
      }
    });
  });

  // Calculate Accuracy & Sort Leaderboard
  const leaderboard = processedPlayers.map(p => ({
    ...p,
    accuracy: p.totalPlayed > 0 ? Math.round((p.wins / p.totalPlayed) * 100) : 0
  })).sort((a, b) => b.earnings - a.earnings);

  return (
    <main className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] flex flex-col items-center antialiased">
      <div className="w-full bg-white/75 backdrop-blur-xl py-4 text-center font-bold text-lg sticky top-0 z-50 border-b border-black/10">
        MFAN 2026: World Cup Edition
      </div>
      
      <div className="w-full max-w-md p-5 space-y-5">
        <ClientDashboard 
          currentUser={currentUser} 
          isGuest={isGuest} 
          matches={matches} 
          bets={bets} 
          leaderboard={leaderboard} 
        />
      </div>
    </main>
  );
}