import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function GameHistory({ bets = [] }) {
  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <h3 className="text-lg font-bold text-white mb-4">Recent Games</h3>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {bets.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No bets yet</p>
        ) : (
          bets.map((bet) => (
            <div
              key={bet.id}
              className="flex items-center justify-between p-3 bg-slate-700 rounded hover:bg-slate-600 transition"
            >
              <div className="flex items-center gap-3">
                {bet.status === 'won' ? (
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-red-400" />
                )}
                <div>
                  <p className="text-sm font-medium text-white">
                    ${bet.bet_amount.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {bet.status === 'won'
                      ? `Cashed out at ${bet.cashout_multiplier.toFixed(2)}x`
                      : 'Crashed'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-bold ${
                    bet.status === 'won' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {bet.status === 'won'
                    ? `+$${bet.payout.toFixed(2)}`
                    : `-$${bet.bet_amount.toFixed(2)}`}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
