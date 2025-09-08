'use client';

import React, { useState } from 'react';
import { Tournament, User } from '../../lib/types';
import Header from '../common/Header';
import Tabs from '../common/Tabs';
import ParticipantListView from './ParticipantListView';
import BracketView from './BracketView';
import { ARROW_LEFT_SVG, DLS_COIN_SVG, USERS_SVG } from '../icons/Icons';

interface TournamentDetailViewProps {
  tournament: Tournament;
  allUsers: User[];
  onBack: () => void;
  initialTab: 'overview' | 'players';
}

const TournamentOverview: React.FC<{ tournament: Tournament }> = ({ tournament }) => {
  const { start_date, entry_fee, current_prize, participants, max_participants, status } = tournament;
  const formattedDate = new Date(start_date).toLocaleString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' 
  });

  return (
    <div className="p-4 space-y-6">
      <div>
          <p className="text-sm text-dark-text-secondary">Start Date</p>
          <p className="text-lg font-semibold">{formattedDate}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="bg-dark-card p-4 rounded-lg">
            <p className="text-sm text-dark-text-secondary">Prize Pool</p>
            <p className="font-bold text-2xl text-green-400 flex items-center justify-center">{DLS_COIN_SVG}{current_prize.toLocaleString()}</p>
        </div>
         <div className="bg-dark-card p-4 rounded-lg">
            <p className="text-sm text-dark-text-secondary">Entry Fee</p>
            <p className="font-bold text-2xl flex items-center justify-center">{DLS_COIN_SVG}{entry_fee.toLocaleString()}</p>
        </div>
      </div>
       <div className="bg-dark-card p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-dark-text-secondary">Participants</p>
                <p className="text-sm font-bold">{participants.length} / {max_participants}</p>
            </div>
            <div className="w-full bg-dark-bg rounded-full h-2.5">
                <div 
                    className="bg-brand-primary h-2.5 rounded-full" 
                    style={{ width: `${(participants.length / max_participants) * 100}%` }}
                ></div>
            </div>
      </div>
    </div>
  );
};

type TournamentDetailTab = 'overview' | 'players' | 'brackets';

const TournamentDetailView: React.FC<TournamentDetailViewProps> = ({ tournament, allUsers, onBack, initialTab }) => {
  const [activeTab, setActiveTab] = useState<TournamentDetailTab>(initialTab);
  
  const tabs = [{ id: 'overview', label: 'Overview' }, { id: 'players', label: `Players (${tournament.participants.length})` }];
  if (tournament.status === 'ongoing' || tournament.status === 'completed') {
    tabs.push({ id: 'brackets', label: 'Brackets' });
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'players':
        return <ParticipantListView tournament={tournament} allUsers={allUsers} />;
      case 'brackets':
        return <BracketView tournament={tournament} allUsers={allUsers} />;
      case 'overview':
      default:
        return <TournamentOverview tournament={tournament} />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header title={tournament.game.name}>
        <button onClick={onBack} className="absolute left-4 p-2 rounded-full hover:bg-dark-card">
          {ARROW_LEFT_SVG}
        </button>
      </Header>
      <div>
        <img src={tournament.game.image_url} alt={tournament.game.name} className="w-full h-40 object-cover" />
        <div className="p-4 bg-dark-card border-b border-dark-border">
            <h1 className="text-2xl font-bold">{tournament.name}</h1>
        </div>
      </div>
      <Tabs tabs={tabs} activeTab={activeTab} onTabClick={(tabId) => setActiveTab(tabId as TournamentDetailTab)} />
      <main className="flex-grow">
        {renderContent()}
      </main>
    </div>
  );
};

export default TournamentDetailView;