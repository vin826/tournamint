'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Tournament } from '../../lib/types';
import { DLS_COIN_SVG, USERS_SVG } from '../icons/Icons';

interface TournamentCardProps {
  tournament: Tournament;
  onJoin?: (tournamentId: string, fee: number) => void;
  isJoined?: boolean;
  onSelect?: (tournamentId: string) => void;
  onViewParticipants?: (tournamentId: string) => void;
  index: number;
}

const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
      },
    }),
};

const TournamentCard: React.FC<TournamentCardProps> = ({ tournament, onJoin, isJoined = false, onSelect, onViewParticipants, index }) => {
  const { name, game, start_date, entry_fee, current_prize, participants, max_participants, status } = tournament;
  
  const formattedDate = new Date(start_date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const getStatusChip = () => {
    switch(status) {
      case 'upcoming':
        return <span className="text-xs font-semibold bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full">{status}</span>;
      case 'ongoing':
        return <span className="text-xs font-semibold bg-green-500/20 text-green-300 px-2 py-1 rounded-full">{status}</span>;
      case 'completed':
        return <span className="text-xs font-semibold bg-gray-500/20 text-gray-400 px-2 py-1 rounded-full">{status}</span>;
      default:
        return null;
    }
  }

  return (
    <motion.div 
        className="bg-dark-card border-b border-dark-border p-4 flex flex-col space-y-3"
        custom={index}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        viewport={{ once: true }}
    >
      <div onClick={() => onSelect && onSelect(tournament.id)} className="cursor-pointer space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-dark-text-secondary text-sm">{game.name}</p>
            <h3 className="text-lg font-bold text-dark-text">{name}</h3>
            <p className="text-sm text-dark-text-secondary">Starts: {formattedDate}</p>
          </div>
          {getStatusChip()}
        </div>
        <img src={game.image_url} alt={game.name} className="rounded-lg object-cover w-full h-32" />
      </div>
      <div className="flex justify-between items-center text-sm">
        <div className="flex flex-col">
            <span className="text-dark-text-secondary">Prize Pool</span>
            <span className="font-bold text-lg text-green-400 flex items-center">{DLS_COIN_SVG}{current_prize.toLocaleString()}</span>
        </div>
        <button 
          onClick={() => onViewParticipants && onViewParticipants(tournament.id)} 
          className="flex flex-col items-center text-left hover:bg-dark-border/50 p-2 -m-2 rounded-md transition-colors"
          aria-label={`View ${participants.length} participants`}
        >
            <span className="text-dark-text-secondary">Participants</span>
            <span className="font-bold flex items-center">{USERS_SVG}{participants.length} / {max_participants}</span>
        </button>
        <div className="flex flex-col items-end">
            <span className="text-dark-text-secondary">Entry Fee</span>
            <span className="font-bold text-lg flex items-center">{DLS_COIN_SVG}{entry_fee.toLocaleString()}</span>
        </div>
      </div>
      {onJoin && status === 'upcoming' && (
        <motion.button
          onClick={() => onJoin(tournament.id, entry_fee)}
          disabled={isJoined}
          className={`w-full mt-2 py-2 px-4 rounded-full font-bold
            ${isJoined 
              ? 'bg-green-600 text-white cursor-not-allowed'
              : 'bg-brand-primary text-white'}`}
          whileHover={!isJoined ? { scale: 1.03, backgroundColor: 'rgb(29 155 240 / 0.9)' } : {}}
          whileTap={!isJoined ? { scale: 0.98 } : {}}
          transition={{ duration: 0.2 }}
        >
          {isJoined ? 'Joined' : 'Join Tournament'}
        </motion.button>
      )}
    </motion.div>
  );
};

export default TournamentCard;