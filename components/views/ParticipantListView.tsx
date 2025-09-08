
import React from 'react';
import { Tournament, User } from '../../lib/types';

interface ParticipantListViewProps {
  tournament: Tournament;
  allUsers: User[];
}

const ParticipantListView: React.FC<ParticipantListViewProps> = ({ tournament, allUsers }) => {
  const participants = tournament.participants
    .map(userId => allUsers.find(u => u.id === userId))
    .filter((u): u is User => u !== undefined);

  if (participants.length === 0) {
    return <p className="text-center text-dark-text-secondary p-8">No participants have joined yet.</p>;
  }

  return (
    <div className="divide-y divide-dark-border">
      {participants.map(user => (
        <div key={user.id} className="p-4 flex items-center space-x-4 transition-colors hover:bg-dark-card/50">
          <img src={user.avatar_url} alt={user.username} className="w-12 h-12 rounded-full" />
          <div>
            <p className="font-bold text-dark-text">{user.username}</p>
            <p className="text-sm text-dark-text-secondary">Joined Recently</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ParticipantListView;