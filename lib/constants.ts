
import { User, Tournament, Transaction, Game, Event } from './types';

export const mockGames: Game[] = [
  { id: 'game_1', name: 'Apex Legends', image_url: 'https://picsum.photos/seed/apex/400/200' },
  { id: 'game_2', name: 'Valorant', image_url: 'https://picsum.photos/seed/valorant/400/200' },
  { id: 'game_3', name: 'Fortnite', image_url: 'https://picsum.photos/seed/fortnite/400/200' },
];

export const mockEvents: Event[] = [
    {
        id: 'event_1',
        name: 'Summer Skirmish 2024',
        description: 'The biggest event of the summer! Featuring tournaments in all your favorite games.',
        banner_image_url: 'https://picsum.photos/seed/summer-event/800/400'
    },
    {
        id: 'event_2',
        name: 'Winter Classic',
        description: 'Compete in the cold and prove you\'re the best in our annual Winter Classic.',
        banner_image_url: 'https://picsum.photos/seed/winter-event/800/400'
    }
];

export const mockUsers: User[] = [
  { id: 'user_1', username: 'ProGamerX', avatar_url: 'https://i.pravatar.cc/150?u=user_1', dls_balance: 5000 },
  { id: 'user_2', username: 'NoobMaster69', avatar_url: 'https://i.pravatar.cc/150?u=user_2', dls_balance: 1200 },
  { id: 'user_3', username: 'ShadowStrike', avatar_url: 'https://i.pravatar.cc/150?u=user_3', dls_balance: 3000 },
  { id: 'user_4', username: 'PixelPilot', avatar_url: 'https://i.pravatar.cc/150?u=user_4', dls_balance: 4500 },
  { id: 'user_5', username: 'CyberNinja', avatar_url: 'https://i.pravatar.cc/150?u=user_5', dls_balance: 2200 },
  { id: 'user_6', username: 'VortexViper', avatar_url: 'https://i.pravatar.cc/150?u=user_6', dls_balance: 800 },
  { id: 'user_7', username: 'GlitchGamer', avatar_url: 'https://i.pravatar.cc/150?u=user_7', dls_balance: 15000 },
  { id: 'user_8', username: 'QuantumQuake', avatar_url: 'https://i.pravatar.cc/150?u=user_8', dls_balance: 750 },
  { id: 'user_9', username: 'FusionFlame', avatar_url: 'https://i.pravatar.cc/150?u=user_9', dls_balance: 9000 },
  { id: 'user_10', username: 'WarpWraith', avatar_url: 'https://i.pravatar.cc/150?u=user_10', dls_balance: 1100 },
];


export const mockTournaments: Tournament[] = [
  {
    id: 'tourney_1',
    event_id: 'event_1',
    name: 'Apex Predator Series',
    game: mockGames[0],
    start_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    entry_fee: 500,
    initial_prize: 10000,
    current_prize: 12500,
    participants: ['user_2', 'user_3', 'user_4', 'user_5'],
    max_participants: 60,
    status: 'upcoming',
    format: 'single-elimination',
  },
  {
    id: 'tourney_2',
    event_id: 'event_1',
    name: 'Valorant Champions Tour: Open',
    game: mockGames[1],
    start_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    entry_fee: 1000,
    initial_prize: 50000,
    current_prize: 50000,
    participants: [],
    max_participants: 128,
    status: 'upcoming',
    format: 'single-elimination',
  },
  {
    id: 'tourney_3',
    event_id: 'event_2',
    name: 'Friday Night Fortnite',
    game: mockGames[2],
    start_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    entry_fee: 100,
    initial_prize: 1000,
    current_prize: 4500,
    participants: ['user_1', 'user_2', 'user_3', 'user_4', 'user_5', 'user_6', 'user_7', 'user_8', 'user_9', 'user_10'],
    max_participants: 100,
    status: 'completed',
    format: 'round-robin',
  },
    {
    id: 'tourney_4',
    event_id: 'event_2',
    name: 'Ongoing Valorant Clash',
    game: mockGames[1],
    start_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    entry_fee: 250,
    initial_prize: 5000,
    current_prize: 7250,
    participants: ['user_1', 'user_2', 'user_3', 'user_4', 'user_5', 'user_6', 'user_7', 'user_8', 'user_9', 'user_10'],
    max_participants: 32,
    status: 'ongoing',
    format: 'single-elimination',
    matchups: {
      'R1M1': { p1: { id: 'user_1', score: 2 }, p2: { id: 'user_2', score: 1 }, winnerId: 'user_1' },
      'R1M2': { p1: { id: 'user_3', score: 0 }, p2: { id: 'user_4', score: 2 }, winnerId: 'user_4' },
      'R1M3': { p1: { id: 'user_5', score: 2 }, p2: { id: 'user_6', score: 0 }, winnerId: 'user_5' },
      'R1M4': { p1: { id: 'user_7', score: 1 }, p2: { id: 'user_8', score: 2 }, winnerId: 'user_8' },
      'R2M1': { p1: { id: 'user_1', score: 2 }, p2: { id: 'user_4', score: 1 }, winnerId: 'user_1' },
      'R2M2': { p1: { id: 'user_5', score: 0 }, p2: { id: 'user_8', score: 2 }, winnerId: 'user_8' },
      'R3M1': { p1: { id: 'user_1', score: 0 }, p2: { id: 'user_8', score: 0 }, winnerId: null },
    }
  }
];

export const mockTransactions: Transaction[] = [
    { 
        id: 'txn_1',
        user_id: 'user_1',
        tournament_id: 'tourney_4',
        amount: 250,
        type: 'entry_fee',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 60000).toISOString()
    },
    { 
        id: 'txn_2',
        user_id: 'user_1',
        tournament_id: null,
        amount: 5250,
        type: 'deposit',
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
];