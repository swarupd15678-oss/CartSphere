import React, { useState } from 'react';
import {
  X,
  Coins,
  Gamepad2,
  Gift,
  Calculator,
  Sparkles,
  CheckCircle2,
  XCircle,
  Trophy,
  ShoppingCart,
} from 'lucide-react';
import { formatCoins } from '../utils/authStore';

const MAX_PLAYS_PER_GAME = 5;
const WIN_REWARD = 0.5;

function generateMathRound() {
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;

  if (op === '+') {
    a = 6 + Math.floor(Math.random() * 24);
    b = 4 + Math.floor(Math.random() * 19);
    answer = a + b;
  } else if (op === '-') {
    a = 18 + Math.floor(Math.random() * 28);
    b = 3 + Math.floor(Math.random() * 14);
    answer = a - b;
  } else {
    a = 3 + Math.floor(Math.random() * 8);
    b = 2 + Math.floor(Math.random() * 7);
    answer = a * b;
  }

  const optionsSet = new Set([answer]);
  while (optionsSet.size < 4) {
    const offset = (Math.floor(Math.random() * 7) + 1) * (Math.random() < 0.5 ? 1 : -1);
    const candidate = answer + offset;
    if (candidate > 0) optionsSet.add(candidate);
  }
  const options = Array.from(optionsSet).sort(() => Math.random() - 0.5);

  return { prompt: `${a} ${op} ${b} = ?`, answer, options };
}

function PlaysIndicator({ used }) {
  const remaining = Math.max(0, MAX_PLAYS_PER_GAME - used);
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: MAX_PLAYS_PER_GAME }).map((_, i) => (
          <span
            key={i}
            className={`w-2.5 h-2.5 rounded-full transition-colors ${
              i < used ? 'bg-slate-300' : 'bg-[#2874F0]'
            }`}
          />
        ))}
      </div>
      <span
        className={`text-[11px] font-bold ${
          remaining === 0 ? 'text-slate-400' : 'text-[#2874F0]'
        }`}
      >
        {remaining}/{MAX_PLAYS_PER_GAME} left
      </span>
    </div>
  );
}

export default function SuperCoinsDrawer({
  isOpen,
  onClose,
  superCoins,
  gamePlays,
  onRecordGameResult,
  onOpenCart,
}) {
  const [coinResult, setCoinResult] = useState(null); // { won, pick, landed }
  const [boxResult, setBoxResult] = useState(null); // { won, pick, winner }
  const [mathRound, setMathRound] = useState(() => generateMathRound());
  const [mathResult, setMathResult] = useState(null); // { won, picked, answer }

  if (!isOpen) return null;

  const coinUsed = Math.min(MAX_PLAYS_PER_GAME, Number(gamePlays?.coinFlip) || 0);
  const boxUsed = Math.min(MAX_PLAYS_PER_GAME, Number(gamePlays?.luckyBox) || 0);
  const mathUsed = Math.min(MAX_PLAYS_PER_GAME, Number(gamePlays?.quickMath) || 0);

  const totalRemaining =
    MAX_PLAYS_PER_GAME * 3 - (coinUsed + boxUsed + mathUsed);

  const handleCoinFlip = (pick) => {
    if (coinUsed >= MAX_PLAYS_PER_GAME) return;
    const landed = Math.random() < 0.5 ? 'Heads' : 'Tails';
    const won = pick === landed;
    setCoinResult({ won, pick, landed });
    onRecordGameResult('coinFlip', won, 'Coin Flip');
  };

  const handleBoxPick = (pick) => {
    if (boxUsed >= MAX_PLAYS_PER_GAME) return;
    const winner = Math.floor(Math.random() * 3) + 1;
    const won = pick === winner;
    setBoxResult({ won, pick, winner });
    onRecordGameResult('luckyBox', won, 'Mystery Box');
  };

  const handleMathAnswer = (picked) => {
    if (mathUsed >= MAX_PLAYS_PER_GAME) return;
    const won = picked === mathRound.answer;
    setMathResult({ won, picked, answer: mathRound.answer });
    onRecordGameResult('quickMath', won, 'Quick Math Blitz');
    // Prepare next question immediately if plays remain
    if (mathUsed + 1 < MAX_PLAYS_PER_GAME) {
      setMathRound(generateMathRound());
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="SuperCoins & Mini-Games"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#164AA8] via-[#2874F0] to-[#3B8BF5] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFC200] text-[#172337] flex items-center justify-center shadow-sm">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold leading-tight">
                SuperCoins Hub
              </h2>
              <p className="text-[11px] text-blue-100">
                Play mini-games &bull; Earn +0.5 Coin per win
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SuperCoins hub"
            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Balance Banner */}
        <div className="px-4 py-3.5 bg-gradient-to-r from-amber-50 to-yellow-50 border-b border-amber-200 flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
              Your Balance
            </p>
            <p className="font-display text-2xl font-extrabold text-[#172337] flex items-center gap-1.5 leading-tight">
              <Coins className="w-5 h-5 text-amber-500" />
              {formatCoins(superCoins)}
              <span className="text-xs font-semibold text-amber-800">Coins</span>
            </p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-200 text-[11px] font-bold text-[#172337]">
              <Gamepad2 className="w-3.5 h-3.5 text-[#2874F0]" />
              {totalRemaining} / 15 plays left
            </span>
            <p className="text-[10px] text-amber-800/80 mt-1">1 Coin = ₹1 off at checkout</p>
          </div>
        </div>

        {/* Games Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4 bg-[#F1F3F6]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              Mini-Games (5 Plays Each)
            </h3>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              +{formatCoins(WIN_REWARD)} Coin / Win
            </span>
          </div>

          {/* GAME 1: COIN FLIP */}
          <section className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-extrabold text-[#172337]">
                    1. Lucky Coin Flip
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Call Heads or Tails — match to win +0.5 coin
                  </p>
                </div>
              </div>
              <PlaysIndicator used={coinUsed} />
            </div>

            {coinResult && (
              <div
                className={`rounded-lg px-3 py-2 text-[11px] font-semibold flex items-center gap-2 ${
                  coinResult.won
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {coinResult.won ? (
                  <CheckCircle2 className="w-4 h-4 text-[#388E3C] shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span>
                  Flipped <strong>{coinResult.landed}</strong> (you picked {coinResult.pick}) —{' '}
                  {coinResult.won ? 'You won +0.5 SuperCoin!' : 'No luck this round.'}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {['Heads', 'Tails'].map((side) => (
                <button
                  key={side}
                  type="button"
                  disabled={coinUsed >= MAX_PLAYS_PER_GAME}
                  onClick={() => handleCoinFlip(side)}
                  className="py-2.5 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-[#172337] text-xs font-extrabold transition shadow-sm"
                >
                  Pick {side}
                </button>
              ))}
            </div>

            {coinUsed >= MAX_PLAYS_PER_GAME && (
              <p className="text-[11px] text-center font-semibold text-slate-500">
                All 5/5 plays completed for Lucky Coin Flip.
              </p>
            )}
          </section>

          {/* GAME 2: MYSTERY BOX */}
          <section className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-[#2874F0] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-extrabold text-[#172337]">
                    2. Mystery Box (1–3)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    One box hides a coin — find it to win +0.5 coin
                  </p>
                </div>
              </div>
              <PlaysIndicator used={boxUsed} />
            </div>

            {boxResult && (
              <div
                className={`rounded-lg px-3 py-2 text-[11px] font-semibold flex items-center gap-2 ${
                  boxResult.won
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {boxResult.won ? (
                  <CheckCircle2 className="w-4 h-4 text-[#388E3C] shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span>
                  Coin was in <strong>Box #{boxResult.winner}</strong> (you picked #{boxResult.pick}
                  ) — {boxResult.won ? 'You won +0.5 SuperCoin!' : 'Try another box next round.'}
                </span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((boxNum) => (
                <button
                  key={boxNum}
                  type="button"
                  disabled={boxUsed >= MAX_PLAYS_PER_GAME}
                  onClick={() => handleBoxPick(boxNum)}
                  className="py-3 rounded-lg bg-blue-50 hover:bg-[#2874F0] hover:text-white border border-blue-200 disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-[#172337] text-xs font-extrabold flex flex-col items-center gap-1 transition"
                >
                  <Gift className="w-4 h-4" />
                  Box #{boxNum}
                </button>
              ))}
            </div>

            {boxUsed >= MAX_PLAYS_PER_GAME && (
              <p className="text-[11px] text-center font-semibold text-slate-500">
                All 5/5 plays completed for Mystery Box.
              </p>
            )}
          </section>

          {/* GAME 3: QUICK MATH BLITZ */}
          <section className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#388E3C] flex items-center justify-center shrink-0">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-extrabold text-[#172337]">
                    3. Quick Math Blitz
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Pick the right answer to earn +0.5 coin
                  </p>
                </div>
              </div>
              <PlaysIndicator used={mathUsed} />
            </div>

            {mathResult && (
              <div
                className={`rounded-lg px-3 py-2 text-[11px] font-semibold flex items-center gap-2 ${
                  mathResult.won
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {mathResult.won ? (
                  <CheckCircle2 className="w-4 h-4 text-[#388E3C] shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                )}
                <span>
                  {mathResult.won
                    ? `Correct (${mathResult.answer})! +0.5 SuperCoin added!`
                    : `Answer was ${mathResult.answer} (you picked ${mathResult.picked}).`}
                </span>
              </div>
            )}

            {mathUsed < MAX_PLAYS_PER_GAME ? (
              <>
                <div className="rounded-lg bg-[#172337] text-white py-3 text-center font-display text-lg font-extrabold tracking-wide">
                  {mathRound.prompt}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {mathRound.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleMathAnswer(opt)}
                      className="py-2 rounded-lg bg-slate-100 hover:bg-[#2874F0] hover:text-white border border-slate-200 text-[#172337] text-sm font-extrabold transition"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-[11px] text-center font-semibold text-slate-500 py-2">
                All 5/5 plays completed for Quick Math Blitz.
              </p>
            )}
          </section>

          <p className="text-[10px] text-center text-slate-500 flex items-center justify-center gap-1 pb-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Max 2.5 SuperCoins per game (7.5 total across all 3 games). Progress is saved per
            account.
          </p>
        </div>

        {/* Footer CTA */}
        <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] font-display text-xs font-extrabold flex items-center justify-center gap-2 transition shadow-sm"
          >
            <ShoppingCart className="w-4 h-4" />
            Redeem Coins in Cart ({formatCoins(superCoins)} Available)
          </button>
        </div>
      </aside>
    </div>
  );
}
