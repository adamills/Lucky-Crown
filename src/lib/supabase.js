import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password
  });
  return { data, error };
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return error;
}

export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  return { data, error };
}

export async function updateUserBalance(userId, newBalance) {
  const { data, error } = await supabase
    .from('users')
    .update({ balance: newBalance, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select();
  return { data, error };
}

export async function createGame() {
  const { data, error } = await supabase
    .from('games')
    .insert({
      status: 'active'
    })
    .select();
  return { data, error };
}

export async function endGame(gameId, crashPoint) {
  const { data, error } = await supabase
    .from('games')
    .update({
      status: 'crashed',
      crash_point: crashPoint,
      ended_at: new Date().toISOString()
    })
    .eq('id', gameId)
    .select();
  return { data, error };
}

export async function placeBet(userId, gameId, betAmount) {
  const { data, error } = await supabase
    .from('bets')
    .insert({
      user_id: userId,
      game_id: gameId,
      bet_amount: betAmount,
      status: 'pending'
    })
    .select();
  return { data, error };
}

export async function cashoutBet(betId, multiplier, payout) {
  const { data, error } = await supabase
    .from('bets')
    .update({
      status: 'won',
      cashout_multiplier: multiplier,
      payout: payout
    })
    .eq('id', betId)
    .select();
  return { data, error };
}

export async function loseBet(betId) {
  const { data, error } = await supabase
    .from('bets')
    .update({
      status: 'lost'
    })
    .eq('id', betId)
    .select();
  return { data, error };
}

export async function getGameBets(gameId) {
  const { data, error } = await supabase
    .from('bets')
    .select('*')
    .eq('game_id', gameId);
  return { data, error };
}

export async function getUserBets(userId, limit = 10) {
  const { data, error } = await supabase
    .from('bets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data, error };
}
