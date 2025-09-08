'use client';

import React, { useState, useMemo } from 'react';
import { Tournament, Event } from '../../lib/types';
import TournamentCard from '../common/TournamentCard';
import { SEARCH_SVG } from '../icons/Icons';

interface SearchViewProps {
  tournaments: Tournament[];
  events: Event[];
  onJoinTournament: (tournamentId: string, fee: number) => void;
  userJoinedTournamentIds: Set<string>;
  onSelectTournament: (tournamentId: string) => void;
  onViewParticipants: (tournamentId: string) => void;
}

const SearchView: React.FC<SearchViewProps> = ({ tournaments, events, onJoinTournament, userJoinedTournamentIds, onSelectTournament, onViewParticipants }) => {
  const [query, setQuery] = useState('');

  const eventMap = useMemo(() => {
    const map = new Map<string, string>();
    events.forEach(event => map.set(event.id, event.name));
    return map;
  }, [events]);

  const filteredTournaments = useMemo(() => {
    if (!query.trim()) {
      return [];
    }

    const lowercasedQuery = query.toLowerCase();

    return tournaments.filter(tournament => {
      const eventName = eventMap.get(tournament.event_id)?.toLowerCase() || '';
      return (
        tournament.name.toLowerCase().includes(lowercasedQuery) ||
        tournament.game.name.toLowerCase().includes(lowercasedQuery) ||
        eventName.includes(lowercasedQuery)
      );
    });
  }, [query, tournaments, eventMap]);

  return (
    <div>
      <div className="p-4 border-b border-dark-border">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-dark-text-secondary">
            {SEARCH_SVG()}
          </span>
          <input
            type="text"
            placeholder="Search tournaments, games, or events..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-dark-card border border-dark-border rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary"
            aria-label="Search"
            autoFocus
          />
        </div>
      </div>
      <div>
        {!query.trim() && (
          <p className="text-center text-dark-text-secondary p-8">Start typing to find your next tournament.</p>
        )}
        {query.trim() && filteredTournaments.length === 0 && (
          <p className="text-center text-dark-text-secondary p-8">No results found for "{query}".</p>
        )}
        {filteredTournaments.map((tournament, index) => (
          <TournamentCard
            key={tournament.id}
            tournament={tournament}
            onJoin={onJoinTournament}
            isJoined={userJoinedTournamentIds.has(tournament.id)}
            onSelect={onSelectTournament}
            onViewParticipants={onViewParticipants}
            index={index}
          />
        ))}
      </div>
    </div>
  );
};

export default SearchView;