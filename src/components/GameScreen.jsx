import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { GameCanvas } from './GameCanvas';
import { BettingPanel } from './BettingPanel';
import { GameHistory } from './GameHistory';
import { GameEngine, calculatePayout } from '../utils/gameEngine';
import {
  createGame,
  endGame,
  placeBet,
  cashoutBet,
  loseBet,
  getUserBets,
  getUserProfile,
  updateUserBalance
} from '../lib/supabase';

export function GameScreen({ user, onSignOut }) {
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashed, setCrashed] = useState(false);
  const [gameActive, setGameActive] = useState(false);
  const [balance, setBalance] = useState(1000);
  const [gameEngine, setGameEngine] = useState(null);
  const [currentBet, setCurrentBet] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    const newEngine = new GameEngine();
    setGameEngine(newEngine);
  }, []);

  const loadUserData = async () => {
    try {
      const { data, error } = await getUserProfile(user.id);
      if (!error && data) {
        setBalance(data.balance);
      }
      const { data: betsData } = await getUserBets(user.id, 20);
      if (betsData) {
        setHistory(betsData);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startGame = async () => {
    if (gameActive) return;

    try {
      const { data: gameData, error: gameError } = await createGame();
      if (gameError) throw gameError;

      const gameId = gameData[0].id;
      setGameActive(true);
      setCrashed(false);
      setMultiplier(1.0);

      gameEngine.start(({ multiplier: m, crashed: c, crashPoint }) => {
        setMultiplier(m);

        if (c) {
          setCrashed(true);
          setGameActive(false);
          endGame(gameId, gameEngine.crashPoint);

          if (currentBet && currentBet.gameId === gameId) {
            loseBet(currentBet.betId);
            setCurrentBet(null);
          }

          setTimeout(() => {
            gameEngine.reset();
            setCrashed(false);
            setMultiplier(1.0);
          }, 3000);
        }
      });
    } catch (error) {
      console.error('Failed to start game:', error);
      setGameActive(false);
    }
  };

  const handleBet = async (betAmount) => {
    if (!gameActive || currentBet) return;

    try {
      const gameId = ''; // Current game ID would need to be tracked
      const { data, error } = await placeBet(user.id, gameId, betAmount);

      if (error) throw error;

      const newBalance = balance - betAmount;
      setBalance(newBalance);
      await updateUserBalance(user.id, newBalance);

      setCurrentBet({
        betId: data[0].id,
        gameId: gameId,
        amount: betAmount
      });
    } catch (error) {
      console.error('Failed to place bet:', error);
    }
  };

  const handleCashout = async () => {
    if (!gameActive || !currentBet) return;

    const payout = gameEngine.cashout(({ multiplier: m }) => {
      setMultiplier(m);
    });

    if (payout) {
      try {
        const winnings = calculatePayout(currentBet.amount, payout);
        await cashoutBet(currentBet.betId, payout, winnings);

        const newBalance = balance + winnings;
        setBalance(newBalance);
        await updateUserBalance(user.id, newBalance);

        setGameActive(false);
        setCurrentBet(null);

        await loadUserData();
      } catch (error) {
        console.error('Failed to cashout:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Aviator</h1>
          <button
            onClick={onSignOut}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <GameCanvas multiplier={multiplier} crashed={crashed} />

            <button
              onClick={startGame}
              disabled={gameActive}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-600 disabled:to-slate-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded transition text-lg"
            >
              {gameActive ? 'Game Running...' : 'Start Game'}
            </button>
          </div>

          <div className="space-y-6">
            <BettingPanel
              balance={balance}
              gameActive={gameActive}
              canBet={gameActive && !currentBet}
              onBet={handleBet}
              onCashout={handleCashout}
              currentMultiplier={multiplier}
              hasBet={!!currentBet}
            />
            <GameHistory bets={history} />
          </div>
        </div>
      </div>
    </div>
  );
}
