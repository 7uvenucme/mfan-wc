'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ClientDashboard({ currentUser, isGuest, matches, bets, leaderboard }: any) {
  const router = useRouter();
  const [loadingMatch, setLoadingMatch] = useState<number | null>(null);

  const handleVote = async (matchId: number, selectedTeam: string) => {
    if (isGuest) return;
    setLoadingMatch(matchId);
    
    await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId, playerId: currentUser.id, selectedTeam }),
    });
    
    setLoadingMatch(null);
    router.refresh(); // Tells Next.js to re-fetch the server data instantly
  };

  const now = new Date();
  const upcomingMatches = matches.filter((m: any) => !m.winner);

  return (
    <>
      {/* Header View */}
      <h2 className="text-xl font-bold tracking-tight mb-2 text-[#8E8E93]">
        {isGuest ? 'View only access' : `Hello, ${currentUser.name}`}
      </h2>

      {/* Upcoming Matches */}
      {upcomingMatches.map((match: any) => {
        const myBet = bets.find((b: any) => b.match_id === match.id && b.player_id === currentUser.id);
        const kickoff = new Date(match.kickoff_time);
        const isLocked = now >= new Date(kickoff.getTime() - 30 * 60000) || isGuest;

        return (
          <div key={match.id} className="bg-white rounded-2xl shadow-sm p-6 mb-4">
            <div className="text-xs font-bold text-[#8E8E93] mb-1">
              {kickoff.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}
            </div>
            <div className="font-extrabold text-xl mb-4">{match.team_a} vs {match.team_b}</div>
            
            <div className="flex gap-3">
              <button 
                disabled={isLocked || loadingMatch === match.id}
                onClick={() => handleVote(match.id, match.team_a)}
                className={`flex-1 py-3 rounded-xl font-semibold transition-transform active:scale-95 disabled:opacity-50
                  ${myBet?.selected_team === match.team_a ? 'bg-[#5856D6] text-white' : 'bg-[#E5E5EA] text-[#1C1C1E]'}`}
              >
                {match.team_a}
              </button>
              <button 
                disabled={isLocked || loadingMatch === match.id}
                onClick={() => handleVote(match.id, match.team_b)}
                className={`flex-1 py-3 rounded-xl font-semibold transition-transform active:scale-95 disabled:opacity-50
                  ${myBet?.selected_team === match.team_b ? 'bg-[#007AFF] text-white' : 'bg-[#E5E5EA] text-[#1C1C1E]'}`}
              >
                {match.team_b}
              </button>
            </div>
          </div>
        );
      })}

      {/* Leaderboard */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">Leaderboard</h2>
        <table className="w-full text-left border-collapse">
          <tbody>
            {leaderboard.map((player: any, index: number) => (
              <tr key={player.id} className={`border-b border-[#F2F2F7] ${player.name === currentUser.name ? 'text-[#5856D6]' : ''}`}>
                <td className="py-3 text-[#8E8E93] text-sm w-8">{index + 1}</td>
                <td className="py-3 font-medium">{player.name}</td>
                <td className="py-3 text-right text-sm text-[#8E8E93] pr-4">{player.accuracy}%</td>
                <td className={`py-3 text-right font-bold ${player.earnings >= 0 ? 'text-[#248A3D]' : 'text-[#CF3232]'}`}>
                  ₹{Math.abs(player.earnings)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}