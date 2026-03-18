import React, { useState } from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';

export function BettingPanel({
  balance,
  gameActive,
  canBet,
  onBet,
  onCashout,
  currentMultiplier,
  hasBet
}) {
  const [betAmount, setBetAmount] = useState(10);
  const [targetMultiplier, setTargetMultiplier] = useState(2);

  const handleBet = () => {
    if (betAmount > 0 && betAmount <= balance) {
      onBet(betAmount);
      setBetAmount(10);
    }
  };

  const potentialWinnings = (betAmount * targetMultiplier).toFixed(2);

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <p className="text-slate-400 text-sm mb-1">Balance</p>
          <p className="text-2xl font-bold text-emerald-400">
            ${balance.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-slate-400 text-sm mb-1">Current Multiplier</p>
          <p className="text-2xl font-bold text-blue-400">
            {gameActive ? currentMultiplier.toFixed(2) : '-'}x
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Bet Amount
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input
              type="number"
              value={betAmount}
              onChange={(e) => setBetAmount(Math.max(0, parseFloat(e.target.value) || 0))}
              disabled={gameActive || !canBet}
              className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500 disabled:opacity-50"
              min="0.01"
              step="0.01"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Target Multiplier
          </label>
          <div className="relative">
            <TrendingUp className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input
              type="number"
              value={targetMultiplier}
              onChange={(e) => setTargetMultiplier(Math.max(1, parseFloat(e.target.value) || 1))}
              disabled={gameActive}
              className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500 disabled:opacity-50"
              min="1.01"
              step="0.1"
            />
          </div>
        </div>

        <div className="bg-slate-700 rounded p-3">
          <p className="text-slate-400 text-sm">Potential Winnings</p>
          <p className="text-xl font-bold text-emerald-400">${potentialWinnings}</p>
        </div>

        {!gameActive && canBet && !hasBet && (
          <button
            onClick={handleBet}
            disabled={betAmount <= 0 || betAmount > balance}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded transition"
          >
            Place Bet
          </button>
        )}

        {gameActive && hasBet && (
          <button
            onClick={onCashout}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded transition animate-pulse"
          >
            Cash Out - {currentMultiplier.toFixed(2)}x
          </button>
        )}

        {gameActive && !hasBet && (
          <div className="w-full bg-slate-700 text-slate-400 font-bold py-2 px-4 rounded text-center">
            Game in progress...
          </div>
        )}
      </div>
    </div>
  );
}
