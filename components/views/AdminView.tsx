'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tournament, Game, Event, User } from '../../lib/types';
import Header from '../common/Header';
import { mockGames, mockEvents } from '../../lib/constants';
import { LOGOUT_SVG, PLUS_SVG, SPARKLES_SVG, TRASH_SVG, PENCIL_SVG, MANAGE_BRACKET_SVG } from '../icons/Icons';
import SingleEliminationBracket from '../brackets/SingleEliminationBracket';
import Modal from '../common/Modal';
import NumberInput from '../common/NumberInput';

interface ScoreEditModalProps {
    matchData: {
        tournamentId: string;
        matchId: string;
        p1: { id: string | null; name: string; score: number };
        p2: { id: string | null; name: string; score: number };
    };
    onClose: () => void;
    onSave: (tournamentId: string, matchId: string, p1Score: number, p2Score: number) => void;
    isOpen: boolean;
}

const ScoreEditModal: React.FC<ScoreEditModalProps> = ({ matchData, isOpen, onClose, onSave }) => {
    const [p1Score, setP1Score] = useState(matchData.p1.score);
    const [p2Score, setP2Score] = useState(matchData.p2.score);

    useEffect(() => {
        setP1Score(matchData.p1.score);
        setP2Score(matchData.p2.score);
    }, [matchData]);

    const handleSave = () => {
        onSave(matchData.tournamentId, matchData.matchId, p1Score, p2Score);
    };

    return (
        <AnimatePresence>
        {isOpen && (
            <Modal
                isOpen={true}
                onClose={onClose}
                title="Edit Match Score"
            >
                <div className="p-4 space-y-4 w-80">
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-lg truncate pr-4" title={matchData.p1.name}>{matchData.p1.name}</span>
                        <NumberInput
                            value={p1Score}
                            onChange={setP1Score}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-lg truncate pr-4" title={matchData.p2.name}>{matchData.p2.name}</span>
                        <NumberInput
                            value={p2Score}
                            onChange={setP2Score}
                        />
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button" onClick={onClose} className="bg-dark-border text-white font-bold py-2 px-4 rounded-full hover:bg-dark-border/80">Cancel</motion.button>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button" onClick={handleSave} className="bg-brand-primary text-white font-bold py-2 px-4 rounded-full hover:bg-brand-primary/90">Save Score</motion.button>
                    </div>
                </div>
            </Modal>
        )}
        </AnimatePresence>
    );
};

interface AdminViewProps {
  tournaments: Tournament[];
  allUsers: User[];
  onUpdateTournament: (tournament: Tournament) => void;
  onAddTournament: (tournament: Tournament) => void;
  onDeleteTournament: (tournamentId: string) => void;
  switchToUserView: () => void;
  onUpdateMatchup: (tournamentId: string, matchId: string, p1Score: number, p2Score: number) => void;
}

const listVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
};

const AdminView: React.FC<AdminViewProps> = ({
  tournaments,
  allUsers,
  onUpdateTournament,
  onAddTournament,
  onDeleteTournament,
  switchToUserView,
  onUpdateMatchup
}) => {
  const [tournamentToManage, setTournamentToManage] = useState<Tournament | 'new' | null>(null);
  const [managingBracketId, setManagingBracketId] = useState<string | null>(null);
  const [matchToEdit, setMatchToEdit] = useState<{ tournamentId: string; matchId: string } | null>(null);

  const isFormVisible = tournamentToManage !== null;
  const managingTournament = tournaments.find(t => t.id === managingBracketId);
  const userMap = useMemo(() => new Map(allUsers.map(user => [user.id, user])), [allUsers]);
  const getParticipantName = useCallback((id: string | null) => id ? userMap.get(id)?.username || 'TBD' : 'TBD', [userMap]);

  const getParticipant = useCallback((id: string | null): User | null => {
    if (!id) return null;
    return userMap.get(id) ?? null;
  }, [userMap]);

  const matchBeingEditedData = useMemo(() => {
    if (!matchToEdit) return null;
    const tournament = tournaments.find(t => t.id === matchToEdit.tournamentId);
    if (!tournament || !tournament.matchups) return null;
    const matchData = tournament.matchups[matchToEdit.matchId];
    if (!matchData) return null;
    
    return {
        tournamentId: tournament.id,
        matchId: matchToEdit.matchId,
        p1: { ...matchData.p1, name: getParticipantName(matchData.p1.id) },
        p2: { ...matchData.p2, name: getParticipantName(matchData.p2.id) },
    };
  }, [matchToEdit, tournaments, getParticipantName]);

  const handleAddNewClick = () => {
    setTournamentToManage('new');
  };

  const handleEditClick = (tournament: Tournament) => {
    setTournamentToManage(tournament);
  };

  const handleCancel = () => {
    setTournamentToManage(null);
  }

  const handleSave = (tournament: Tournament) => {
    if (tournamentToManage === 'new') {
        onAddTournament(tournament);
    } else {
        onUpdateTournament(tournament);
    }
    setTournamentToManage(null);
  };
  
  const handleSaveScore = (tournamentId: string, matchId: string, p1Score: number, p2Score: number) => {
    onUpdateMatchup(tournamentId, matchId, p1Score, p2Score);
    setMatchToEdit(null);
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="Admin Panel">
        <button onClick={switchToUserView} className="text-dark-text-secondary hover:text-dark-text" title="Switch to User View">
          {LOGOUT_SVG}
        </button>
      </Header>
      <main className="p-4 space-y-4">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Manage Tournaments</h2>
            <motion.button
              onClick={isFormVisible ? handleCancel : handleAddNewClick}
              className="bg-brand-secondary text-white font-bold py-2 px-4 rounded-full flex items-center space-x-2 hover:bg-brand-secondary/90 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
            {isFormVisible ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
            ) : PLUS_SVG}
            <span>{isFormVisible ? 'Cancel' : 'Add New'}</span>
            </motion.button>
        </div>
        
        <AnimatePresence>
            {isFormVisible && (
                 <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                 >
                    <TournamentForm onSave={handleSave} onCancel={handleCancel} tournamentToEdit={tournamentToManage === 'new' ? undefined : tournamentToManage} />
                 </motion.div>
            )}
        </AnimatePresence>

        <motion.div className="bg-dark-card rounded-lg overflow-hidden" initial="hidden" animate="visible" variants={listVariants}>
          {tournaments.map(t => (
            <motion.div key={t.id} variants={itemVariants} className="p-4 border-b border-dark-border flex justify-between items-center last:border-b-0 flex-wrap">
              <div className="mb-2 sm:mb-0">
                <p className="font-bold">{t.name}</p>
                <p className="text-sm text-dark-text-secondary">{t.game.name} - {t.status}</p>
              </div>
              <div className="flex space-x-2">
                 {(t.status === 'ongoing' || t.status === 'completed') && t.format === 'single-elimination' && t.matchups && (
                    <button onClick={() => setManagingBracketId(t.id)} className="p-2 rounded-full hover:bg-dark-border transition-colors text-dark-text-secondary hover:text-dark-text" title="Manage Bracket">
                        {MANAGE_BRACKET_SVG}
                    </button>
                )}
                <button onClick={() => handleEditClick(t)} className="p-2 rounded-full hover:bg-dark-border transition-colors text-dark-text-secondary hover:text-dark-text" title="Edit Tournament">
                    {PENCIL_SVG}
                </button>
                 <button onClick={() => onDeleteTournament(t.id)} className="p-2 rounded-full text-red-500 hover:bg-red-500/20 transition-colors" title="Delete Tournament">
                    {TRASH_SVG}
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </main>
      
      <AnimatePresence>
        {managingTournament && (
            <Modal 
            isOpen={!!managingTournament}
            onClose={() => setManagingBracketId(null)}
            title={`Manage Bracket: ${managingTournament.name}`}
            >
                {managingTournament.format === 'single-elimination' ? (
                <SingleEliminationBracket 
                    tournament={managingTournament} 
                    getParticipant={getParticipant}
                    onMatchClick={(matchId) => setMatchToEdit({ tournamentId: managingTournament.id, matchId })}
                />
                ) : (
                <div className="p-8 text-center text-dark-text-secondary">
                    Bracket editing for '{managingTournament.format}' is not yet supported.
                </div>
                )}
            </Modal>
        )}
      </AnimatePresence>
      {matchBeingEditedData && (
        <ScoreEditModal
            isOpen={!!matchToEdit}
            matchData={matchBeingEditedData}
            onClose={() => setMatchToEdit(null)}
            onSave={handleSaveScore}
        />
      )}
    </div>
  );
};

interface TournamentFormProps {
    onSave: (tournament: Tournament) => void;
    onCancel: () => void;
    tournamentToEdit?: Tournament;
}

const TournamentForm: React.FC<TournamentFormProps> = ({ onSave, onCancel, tournamentToEdit }) => {
    const isEditMode = !!tournamentToEdit;
    const [name, setName] = useState('');
    const [eventId, setEventId] = useState(mockEvents[0].id);
    const [gameId, setGameId] = useState(mockGames[0].id);
    const [format, setFormat] = useState<'single-elimination' | 'double-elimination' | 'round-robin'>('single-elimination');
    const [entryFee, setEntryFee] = useState('100');
    const [prize, setPrize] = useState('1000');
    const [maxParticipants, setMaxParticipants] = useState('64');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [isSuggesting, setIsSuggesting] = useState(false);

    useEffect(() => {
      if (tournamentToEdit) {
        setName(tournamentToEdit.name);
        setEventId(tournamentToEdit.event_id);
        setGameId(tournamentToEdit.game.id);
        setFormat(tournamentToEdit.format);
        setEntryFee(String(tournamentToEdit.entry_fee));
        setPrize(String(tournamentToEdit.initial_prize));
        setMaxParticipants(String(tournamentToEdit.max_participants));
        setStartDate(new Date(tournamentToEdit.start_date).toISOString().split('T')[0]);
      } else {
        // Reset for "Add New" mode, which happens if tournamentToEdit becomes undefined
        setName('');
        setEventId(mockEvents[0].id);
        setGameId(mockGames[0].id);
        setFormat('single-elimination');
        setEntryFee('100');
        setPrize('1000');
        setMaxParticipants('64');
        setStartDate(new Date().toISOString().split('T')[0]);
      }
    }, [tournamentToEdit]);

    const handleSuggestName = useCallback(async () => {
        const selectedGame = mockGames.find(g => g.id === gameId);
        if (!selectedGame) return;
        setIsSuggesting(true);
        try {
            const response = await fetch('/api/generate-name', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gameName: selectedGame.name }),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch tournament name suggestion');
            }

            const data = await response.json();
            const names = data.names || [];

            if (names.length > 0) {
                setName(names[Math.floor(Math.random() * names.length)]);
            }
        } catch (error) {
            console.error("Error suggesting name:", error);
            // Fallback behavior
            setName(`${selectedGame.name} Challenge`);
        } finally {
            setIsSuggesting(false);
        }
    }, [gameId]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const selectedGame = mockGames.find(g => g.id === gameId);
        if (!selectedGame) return;

        const baseTournamentData = {
            name,
            game: selectedGame,
            event_id: eventId,
            start_date: new Date(startDate).toISOString(),
            entry_fee: parseInt(entryFee, 10),
            initial_prize: parseInt(prize, 10),
            max_participants: parseInt(maxParticipants, 10),
            format: format,
        };

        if (isEditMode) {
             const updatedTournament: Tournament = {
                ...tournamentToEdit,
                ...baseTournamentData,
                // Recalculate current_prize based on new fee/prize, preserving existing participant contributions
                current_prize: baseTournamentData.initial_prize + (tournamentToEdit.participants.length * baseTournamentData.entry_fee)
             };
             onSave(updatedTournament);
        } else {
            const newTournament: Tournament = {
                ...baseTournamentData,
                id: `tourney_${Date.now()}`,
                current_prize: parseInt(prize, 10),
                participants: [],
                status: 'upcoming',
            };
            onSave(newTournament);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-dark-card p-4 rounded-lg space-y-4 border border-dark-border">
            <h3 className="text-lg font-bold">{isEditMode ? `Editing: ${tournamentToEdit.name}` : 'Add New Tournament'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-dark-text-secondary">Event</label>
                    <select value={eventId} onChange={e => setEventId(e.target.value)} className="w-full bg-dark-bg border border-dark-border rounded-md p-2 mt-1">
                        {mockEvents.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-text-secondary">Game</label>
                    <select value={gameId} onChange={e => setGameId(e.target.value)} className="w-full bg-dark-bg border border-dark-border rounded-md p-2 mt-1">
                        {mockGames.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-text-secondary">Format</label>
                    <select value={format} onChange={e => setFormat(e.target.value as 'single-elimination' | 'double-elimination' | 'round-robin')} className="w-full bg-dark-bg border border-dark-border rounded-md p-2 mt-1">
                        <option value="single-elimination">Single Elimination</option>
                        <option value="double-elimination">Double Elimination</option>
                        <option value="round-robin">Round Robin</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-dark-text-secondary">Tournament Name</label>
                <div className="flex items-center space-x-2 mt-1">
                    <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-dark-bg border border-dark-border rounded-md p-2" />
                    <button type="button" onClick={handleSuggestName} disabled={isSuggesting} className="bg-yellow-500 text-black px-3 py-2 rounded-md flex items-center disabled:opacity-50">
                        {isSuggesting ? (
                             <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : SPARKLES_SVG}
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                    <label className="block text-sm font-medium text-dark-text-secondary">Entry Fee</label>
                    <input type="number" value={entryFee} onChange={e => setEntryFee(e.target.value)} required className="w-full bg-dark-bg border border-dark-border rounded-md p-2 mt-1" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-dark-text-secondary">Prize Pool</label>
                    <input type="number" value={prize} onChange={e => setPrize(e.target.value)} required className="w-full bg-dark-bg border border-dark-border rounded-md p-2 mt-1" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-dark-text-secondary">Max Players</label>
                    <input type="number" value={maxParticipants} onChange={e => setMaxParticipants(e.target.value)} required className="w-full bg-dark-bg border border-dark-border rounded-md p-2 mt-1" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-dark-text-secondary">Start Date</label>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="w-full bg-dark-bg border border-dark-border rounded-md p-2 mt-1" />
                </div>
            </div>
            <div className="flex justify-end space-x-2">
                <button type="button" onClick={onCancel} className="bg-dark-border text-white font-bold py-2 px-4 rounded-full hover:bg-dark-border/80">Cancel</button>
                <button type="submit" className="bg-brand-primary text-white font-bold py-2 px-4 rounded-full hover:bg-brand-primary/90">{isEditMode ? 'Save Changes' : 'Create Tournament'}</button>
            </div>
        </form>
    )
}

export default AdminView;