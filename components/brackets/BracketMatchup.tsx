'use client';

import React from 'react';
import { motion } from 'motion/react';

const Participant: React.FC<{
  name: string;
  avatarUrl?: string;
  score: number;
  isWinner: boolean;
}> = ({ name, score, isWinner, avatarUrl }) => {
    const variants = {
        winner: { 
            backgroundColor: '#192734',
            color: '#F7F9F9',
            fontWeight: 700,
        },
        loser: {
            backgroundColor: 'transparent',
            color: '#8899A6',
            fontWeight: 400,
        }
    };
    
    return (
      <motion.div 
        style={{ height: '37.5px' }} 
        className="flex justify-between items-center px-3"
        variants={variants}
        animate={isWinner ? 'winner' : 'loser'}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center space-x-2 overflow-hidden">
            {avatarUrl ? (
                <img src={avatarUrl} alt={name} className="w-6 h-6 rounded-full flex-shrink-0" />
            ) : (
                <div className="w-6 h-6 rounded-full bg-dark-bg flex-shrink-0" />
            )}
            <span className="truncate" title={name || 'TBD'}>{name || 'TBD'}</span>
        </div>
        <motion.span 
            className={`px-2 py-0.5 text-xs font-bold text-dark-text rounded w-10 text-center`}
            animate={{ backgroundColor: isWinner ? '#22c55e' : '#15202B' }}
            transition={{ duration: 0.3 }}
        >
            {score}
        </motion.span>
      </motion.div>
    );
};

interface BracketMatchupProps {
  p1: { id: string | null; name: string; avatarUrl?: string; score: number; };
  p2: { id: string | null; name: string; avatarUrl?: string; score: number; };
  winnerId: string | null;
  onClick?: () => void;
}

export const BracketMatchup: React.FC<BracketMatchupProps> = ({ p1, p2, winnerId, onClick }) => {
    const isClickable = !!onClick;

    return (
        <motion.div 
            onClick={onClick}
            className={`bg-dark-card rounded-md w-48 sm:w-56 text-sm shadow-md h-[77px] flex flex-col justify-center
            ${isClickable ? 'cursor-pointer' : ''}`}
            aria-label={isClickable ? `Edit match: ${p1.name} vs ${p2.name}` : undefined}
            role={isClickable ? 'button' : undefined}
            tabIndex={isClickable ? 0 : -1}
            onKeyDown={e => { if (isClickable && e.key === 'Enter') onClick() }}
            whileHover={isClickable ? { backgroundColor: '#38444D' } : {}}
            transition={{ duration: 0.2 }}
        >
            <Participant name={p1.name} avatarUrl={p1.avatarUrl} score={p1.score} isWinner={winnerId === p1.id} />
            <div className="border-t border-dark-border"></div>
            <Participant name={p2.name} avatarUrl={p2.avatarUrl} score={p2.score} isWinner={winnerId === p2.id} />
        </motion.div>
    );
};