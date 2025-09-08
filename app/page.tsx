'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'motion/react';
import { User, Tournament, Transaction, Event } from '../lib/types';
import { mockUsers, mockTournaments, mockTransactions, mockEvents } from '../lib/constants';
import UserView from '../components/views/UserView';
import AdminView from '../components/views/AdminView';
import LoginView from '../components/views/LoginView';

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [tournaments, setTournaments] = useState<Tournament[]>(mockTournaments);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);

  // For this simulation, we'll always use the first user.
  const currentUser = useMemo(() => users[0], [users]);

  const handleLogin = (asAdmin: boolean) => {
    setIsAdminView(asAdmin);
    setIsLoggedIn(true);
  };

  const handleJoinTournament = useCallback((tournamentId: string, fee: number) => {
    if (currentUser.dls_balance < fee) {
      alert("Not enough DLS coins!");
      return;
    }

    setUsers(prevUsers => 
      prevUsers.map(user => 
        user.id === currentUser.id 
          ? { ...user, dls_balance: user.dls_balance - fee } 
          : user
      )
    );

    setTournaments(prevTournaments => 
      prevTournaments.map(t => 
        t.id === tournamentId 
          ? { ...t, participants: [...t.participants, currentUser.id], current_prize: t.current_prize + fee } 
          : t
      )
    );

    const newTransaction: Transaction = {
      id: `txn_${Date.now()}`,
      user_id: currentUser.id,
      tournament_id: tournamentId,
      amount: fee,
      type: 'entry_fee',
      timestamp: new Date().toISOString(),
    };
    setTransactions(prev => [...prev, newTransaction]);

    alert("Successfully joined tournament!");
  }, [currentUser]);
  
  const handleUpdateTournament = (updatedTournament: Tournament) => {
    setTournaments(prev => prev.map(t => t.id === updatedTournament.id ? updatedTournament : t));
  };
  
  const handleAddTournament = (newTournament: Tournament) => {
    setTournaments(prev => [newTournament, ...prev]);
  };
  
  const handleDeleteTournament = (tournamentId: string) => {
    setTournaments(prev => prev.filter(t => t.id !== tournamentId));
  };
  
  const handleUpdateMatchup = useCallback((tournamentId: string, matchId: string, p1Score: number, p2Score: number) => {
    const WINNING_SCORE = 2; // Assuming Best-of-3

    setTournaments(prevTournaments => {
        const newTournaments = JSON.parse(JSON.stringify(prevTournaments));
        const tournament = newTournaments.find((t: Tournament) => t.id === tournamentId);
        if (!tournament || !tournament.matchups) return prevTournaments;

        const matchups = tournament.matchups;

        // 1. Update the current match's scores and determine winner
        const currentMatch = matchups[matchId];
        currentMatch.p1.score = p1Score;
        currentMatch.p2.score = p2Score;
        
        if (p1Score >= WINNING_SCORE && p1Score > p2Score) currentMatch.winnerId = currentMatch.p1.id;
        else if (p2Score >= WINNING_SCORE && p2Score > p1Score) currentMatch.winnerId = currentMatch.p2.id;
        else currentMatch.winnerId = null;

        // 2. Cascade updates through the bracket using a queue
        const updateQueue = [matchId];
        const processedMatches = new Set<string>();

        // This map defines the structure of an 8-person single-elimination bracket
        const advancementMap: { [key: string]: { nextMatch: string; isP1: boolean } } = {
            'R1M1': { nextMatch: 'R2M1', isP1: true }, 'R1M2': { nextMatch: 'R2M1', isP1: false },
            'R1M3': { nextMatch: 'R2M2', isP1: true }, 'R1M4': { nextMatch: 'R2M2', isP1: false },
            'R2M1': { nextMatch: 'R3M1', isP1: true }, 'R2M2': { nextMatch: 'R3M1', isP1: false },
        };

        while (updateQueue.length > 0) {
            const currentId = updateQueue.shift()!; // Non-null assertion is safe due to loop condition
            if (processedMatches.has(currentId)) continue;
            processedMatches.add(currentId);

            const advancement = advancementMap[currentId];
            if (advancement) {
                const nextMatch = matchups[advancement.nextMatch];
                const winnerOfCurrent = matchups[currentId].winnerId;

                const participantToUpdate = advancement.isP1 ? 'p1' : 'p2';

                // If the incoming winner is different from who is already there, update is needed
                if (nextMatch[participantToUpdate].id !== winnerOfCurrent) {
                    nextMatch[participantToUpdate].id = winnerOfCurrent;

                    // A participant change in a future match requires resetting it
                    nextMatch.p1.score = 0;
                    nextMatch.p2.score = 0;
                    nextMatch.winnerId = null;

                    // Add the affected future match to the queue to continue the cascade
                    if (!updateQueue.includes(advancement.nextMatch)) {
                        updateQueue.push(advancement.nextMatch);
                    }
                }
            }
        }
        
        // 3. Check for tournament completion
        if (matchups['R3M1']?.winnerId) {
            tournament.status = 'completed';
        } else if (tournament.status === 'completed') {
            // If the final match winner is removed, revert status
            tournament.status = 'ongoing';
        }

        return newTournaments;
    });
  }, []);

  const renderAppContent = () => {
    if (!isLoggedIn) {
        return <LoginView onLogin={handleLogin} />;
    }
    
    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="container mx-auto max-w-lg min-h-screen bg-dark-bg border-x border-dark-border"
        >
            {isAdminView ? (
              <AdminView 
                tournaments={tournaments}
                allUsers={users}
                onUpdateTournament={handleUpdateTournament}
                onAddTournament={handleAddTournament}
                onDeleteTournament={handleDeleteTournament}
                onUpdateMatchup={handleUpdateMatchup}
                switchToUserView={() => setIsAdminView(false)}
              />
            ) : (
              <UserView 
                user={currentUser}
                allUsers={users}
                events={events}
                tournaments={tournaments}
                onJoinTournament={handleJoinTournament}
                switchToAdminView={() => setIsAdminView(true)}
              />
            )}
             <footer className="text-center p-4 text-dark-text-secondary text-xs">
                <p>Admin view is for demonstration only. Data is not persisted.</p>
                <p>Built with Next.js, React & Tailwind CSS.</p>
            </footer>
        </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      {renderAppContent()}
    </div>
  );
}