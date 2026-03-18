/*
  # Create Aviator Game Tables

  1. New Tables
    - `users` - Player profiles
    - `games` - Individual game rounds
    - `bets` - Player bets on games
    - `game_history` - Game results history

  2. Security
    - Enable RLS on all tables
    - Users can only see their own data
    - Authenticated users can create bets and access game data

  3. Key Features
    - Track game multiplier and crash point
    - Store player bets with outcomes
    - Maintain game history for statistics
*/

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  username text UNIQUE NOT NULL,
  balance decimal(15,2) DEFAULT 1000.00,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  crash_point decimal(10,4) NOT NULL,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  status text DEFAULT 'active' CHECK (status IN ('active', 'crashed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  bet_amount decimal(10,2) NOT NULL,
  cashout_multiplier decimal(10,4),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'won', 'lost', 'cancelled')),
  payout decimal(10,2),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, game_id)
);

CREATE TABLE IF NOT EXISTS game_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  total_bets int DEFAULT 0,
  total_wagered decimal(15,2) DEFAULT 0,
  total_payouts decimal(15,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Games are viewable by authenticated users"
  ON games FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Bets are viewable by bet owner"
  ON bets FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create their own bets"
  ON bets FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own bets"
  ON bets FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Game history is viewable by authenticated users"
  ON game_history FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX idx_bets_user_game ON bets(user_id, game_id);
CREATE INDEX idx_bets_game_id ON bets(game_id);
CREATE INDEX idx_games_status ON games(status);
