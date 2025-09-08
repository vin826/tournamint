
import React from 'react';
import { Tournament, User } from '../../lib/types';
import { BRACKET_SVG } from '../icons/Icons';
import SingleEliminationBracket from '../brackets/SingleEliminationBracket';
import DoubleEliminationBracket from '../brackets/DoubleEliminationBracket';
import RoundRobinBracket from '../brackets/RoundRobinBracket';

interface BracketViewProps {
    tournament: Tournament;
    allUsers: User[];
}

const BracketView: React.FC<BracketViewProps> = ({ tournament, allUsers }) => {
  const { format } = tournament;

  const userMap = new Map(allUsers.map(user => [user.id, user]));
  
  const getParticipant = (id: string | null): User | null => id ? userMap.get(id) ?? null : null;

  switch (format) {
    case 'single-elimination':
      return <SingleEliminationBracket tournament={tournament} getParticipant={getParticipant} />;
    case 'double-elimination':
      return <DoubleEliminationBracket tournament={tournament} getParticipant={getParticipant} />;
    case 'round-robin':
      return <RoundRobinBracket tournament={tournament} getParticipant={getParticipant} />;
    default:
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center text-dark-text-secondary space-y-4 h-full">
          {BRACKET_SVG}
          <h3 className="text-lg font-bold text-dark-text">Bracket Not Available</h3>
          <p>The bracket for this tournament format is not yet supported.</p>
        </div>
      );
  }
};

export default BracketView;