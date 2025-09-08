'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Tournament, Event } from '../../lib/types';
import Header from '../common/Header';
import TournamentCard from '../common/TournamentCard';
import EventCard from '../common/EventCard';
import UserProfile from './UserProfile';
import BottomNavBar from '../common/BottomNavBar';
import SearchView from './SearchView';
import TournamentDetailView from './TournamentDetailView';
import { ADMIN_PANEL_SVG, DLS_COIN_SVG, ARROW_LEFT_SVG, USER_PROFILE_SVG } from '../icons/Icons';

interface UserViewProps {
  user: User;
  allUsers: User[];
  events: Event[];
  tournaments: Tournament[];
  onJoinTournament: (tournamentId: string, fee: number) => void;
  switchToAdminView: () => void;
}

const PlaceholderView = ({ pageName }: { pageName: string }) => (
    <div className="flex items-center justify-center p-8 h-96">
        <p className="text-dark-text-secondary text-lg text-center">{pageName.charAt(0).toUpperCase() + pageName.slice(1)} functionality is coming soon!</p>
    </div>
);


const UserView: React.FC<UserViewProps> = ({ user, allUsers, events, tournaments, onJoinTournament, switchToAdminView }) => {
  const [activeView, setActiveView] = useState('home');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedTournament, setSelectedTournament] = useState<{ id: string; initialTab: 'overview' | 'players' } | null>(null);

  const userJoinedTournamentIds = new Set(tournaments.filter(t => t.participants.includes(user.id)).map(t => t.id));
  
  const viewVariants = {
    initial: { opacity: 0, x: -20 },
    enter: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
  };

  const handleNavClick = (viewId: string) => {
    if (viewId === 'home') {
      setSelectedEvent(null);
    }
    setActiveView(viewId);
  };
  
  const handleSelectTournament = (tournamentId: string) => {
    setSelectedTournament({ id: tournamentId, initialTab: 'overview' });
  };
  
  const handleViewParticipants = (tournamentId: string) => {
    setSelectedTournament({ id: tournamentId, initialTab: 'players' });
  };

  const tournament = tournaments.find(t => t.id === selectedTournament?.id);
  if (selectedTournament && tournament) {
    return (
      <TournamentDetailView
        tournament={tournament}
        allUsers={allUsers}
        onBack={() => setSelectedTournament(null)}
        initialTab={selectedTournament.initialTab}
      />
    );
  }

  const renderHomeContent = () => {
    if (selectedEvent) {
      const eventTournaments = tournaments.filter(t => t.event_id === selectedEvent.id && (t.status === 'upcoming' || t.status === 'ongoing'));
      return (
        <div>
          <div className="p-4 flex items-center space-x-4 border-b border-dark-border">
              <button onClick={() => setSelectedEvent(null)} className="text-dark-text-secondary hover:text-dark-text p-2 rounded-full hover:bg-dark-card">
                {ARROW_LEFT_SVG}
              </button>
              <div>
                 <h2 className="text-xl font-bold">{selectedEvent.name}</h2>
                 <p className="text-sm text-dark-text-secondary">{selectedEvent.description}</p>
              </div>
          </div>
          {eventTournaments.length > 0 ? (
            eventTournaments.map((tournament, index) => (
                <TournamentCard
                    key={tournament.id}
                    tournament={tournament}
                    onJoin={onJoinTournament}
                    isJoined={userJoinedTournamentIds.has(tournament.id)}
                    onSelect={handleSelectTournament}
                    onViewParticipants={handleViewParticipants}
                    index={index}
                />
            ))
          ) : (
            <p className="text-dark-text-secondary p-4 text-center">No upcoming tournaments for this event right now.</p>
          )}
        </div>
      );
    }

    return (
      <div>
        {events.map((event, index) => (
          <EventCard key={event.id} event={event} onSelect={() => setSelectedEvent(event)} index={index} />
        ))}
      </div>
    );
  };

  const renderContent = () => {
    switch(activeView) {
        case 'home':
            return renderHomeContent();
        case 'profile':
            return <UserProfile 
                        user={user} 
                        allTournaments={tournaments} 
                        onSelectTournament={handleSelectTournament}
                        onViewParticipants={handleViewParticipants}
                    />;
        case 'search':
            return <SearchView
                tournaments={tournaments}
                events={events}
                onJoinTournament={onJoinTournament}
                userJoinedTournamentIds={userJoinedTournamentIds}
                onSelectTournament={handleSelectTournament}
                onViewParticipants={handleViewParticipants}
            />;
        case 'notifications':
        case 'messages':
        case 'following':
            return <PlaceholderView pageName={activeView} />;
        default:
            return renderHomeContent();
    }
  }

  const getHeaderTitle = () => {
    if (activeView === 'home') {
      if (selectedEvent) return selectedEvent.name;
      return "TournaMint";
    }
    if (activeView === 'profile') {
      return "My Profile";
    }
    return activeView.charAt(0).toUpperCase() + activeView.slice(1);
  };

  return (
    <>
      <Header title={getHeaderTitle()}>
        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="flex items-center space-x-1 bg-dark-card px-2 sm:px-3 py-1 rounded-full">
            {DLS_COIN_SVG}
            <span className="font-bold text-sm sm:text-base">{user.dls_balance.toLocaleString()}</span>
          </div>
           <button onClick={() => setActiveView('profile')} className="text-dark-text-secondary hover:text-dark-text" title="View Profile">
            {USER_PROFILE_SVG}
          </button>
          <button onClick={switchToAdminView} className="text-dark-text-secondary hover:text-dark-text" title="Switch to Admin View">
            {ADMIN_PANEL_SVG}
          </button>
        </div>
      </Header>
      
      <main className="pb-20">
        <AnimatePresence mode="wait">
            <motion.div
                key={activeView}
                variants={viewVariants}
                initial="initial"
                animate="enter"
                exit="exit"
                transition={{ duration: 0.2 }}
            >
                {renderContent()}
            </motion.div>
        </AnimatePresence>
      </main>

      <BottomNavBar activeTab={activeView} onTabClick={handleNavClick} />
    </>
  );
};

export default UserView;