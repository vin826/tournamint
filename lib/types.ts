
export interface User {
  id: string;
  username: string;
  avatar_url: string;
  dls_balance: number;
}

export interface Event {
  id: string;
  name: string;
  description: string;
  banner_image_url: string;
}

export interface Matchup {
  p1: { id: string | null; score: number };
  p2: { id: string | null; score: number };
  winnerId?: string | null;
}
export interface Matchups {
  [matchId: string]: Matchup;
}

export interface Tournament {
  id: string;
  event_id: string;
  name: string;
  game: Game;
  start_date: string;
  entry_fee: number;
  initial_prize: number;
  current_prize: number;
  participants: string[]; // array of user_ids
  max_participants: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  format: 'single-elimination' | 'double-elimination' | 'round-robin';
  matchups?: Matchups;
}

export interface Transaction {
  id: string;
  user_id: string;
  tournament_id: string | null;
  amount: number;
  type: 'entry_fee' | 'prize_payout' | 'deposit';
  timestamp: string;
}

export interface Game {
  id: string;
  name: string;
  image_url: string;
}