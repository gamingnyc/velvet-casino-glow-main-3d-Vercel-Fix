import React from "react";
import type { SlotType } from "./RouletteWheel";

interface BettingPanelProps {
  selectedBet: SlotType | null;
  onSelectBet: (bet: SlotType) => void;
  betAmount: number;
  onBetAmountChange: (amount: number) => void;
  balance: number;
  disabled: boolean;
  result: { slot: SlotType; won: boolean; payout: number } | null;
}

const BETS: { type: SlotType; icon: string; label: string; payout: string }[] = [
  { type: "rock", icon: "✊", label: "Rock", payout: "1.5x" },
  { type: "paper", icon: "✋", label: "Paper", payout: "1.5x" },
  { type: "scissors", icon: "✌️", label: "Scissors", payout: "1.5x" },
  { type: "joker", icon: "🃏", label: "Joker", payout: "40x" },
];

const BET_AMOUNTS = [10, 25, 50, 100, 250];

const BettingPanel: React.FC<BettingPanelProps> = ({
  selectedBet,
  onSelectBet,
  betAmount,
  onBetAmountChange,
  balance,
  disabled,
  result,
}) => {
  return (
    <div className="w-full max-w-lg space-y-6">
      {/* Balance */}
      <div className="text-center">
        <p className="font-body text-sm tracking-wider text-foreground/50 uppercase">Balance</p>
        <p className="font-display text-3xl text-gold">${balance.toLocaleString()}</p>
      </div>

      {/* Bet selection */}
      <div className="grid grid-cols-4 gap-3">
        {BETS.map((bet) => (
          <button
            key={bet.type}
            onClick={() => !disabled && onSelectBet(bet.type)}
            disabled={disabled}
            className={`flex flex-col items-center gap-1 rounded-lg border-2 p-3 transition-all duration-300 ${
              selectedBet === bet.type
                ? "border-gold bg-gold/15 shadow-[0_0_20px_hsl(40_80%_55%/0.2)]"
                : "border-foreground/10 bg-card/50 hover:border-gold/30"
            } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            <span className="text-2xl">{bet.icon}</span>
            <span className="font-display text-xs uppercase tracking-wider text-foreground/80">
              {bet.label}
            </span>
            <span className="font-body text-xs text-gold/70">{bet.payout}</span>
          </button>
        ))}
      </div>

      {/* Bet amount */}
      <div className="space-y-2">
        <p className="font-body text-xs tracking-wider text-foreground/40 uppercase text-center">
          Bet Amount
        </p>
        <div className="flex gap-2 justify-center flex-wrap">
          {BET_AMOUNTS.map((amount) => (
            <button
              key={amount}
              onClick={() => !disabled && onBetAmountChange(amount)}
              disabled={disabled || amount > balance}
              className={`px-4 py-1.5 rounded font-display text-xs tracking-wider transition-all ${
                betAmount === amount
                  ? "bg-gold/20 border border-gold/50 text-gold"
                  : "bg-card/50 border border-foreground/10 text-foreground/60 hover:border-gold/20"
              } ${disabled || amount > balance ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
            >
              ${amount}
            </button>
          ))}
        </div>
      </div>

      {/* Result display */}
      {result && (
        <div
          className={`text-center p-5 rounded-lg border space-y-2 ${
            result.won
              ? "border-gold/40 bg-gold/10"
              : "border-crimson/40 bg-crimson/10"
          }`}
        >
          <p className="font-display text-lg uppercase tracking-wider">
            {result.won ? (
              <span className="text-gold">You Won ${result.payout}!</span>
            ) : (
              <span className="text-crimson">You Lost!</span>
            )}
          </p>
          <div className="font-body text-sm text-foreground/60 space-y-1">
            <p>
              Wheel landed on{" "}
              <span className="font-display text-foreground/90 uppercase">
                {result.slot === "joker" ? "🃏 Joker" : result.slot === "rock" ? "✊ Rock" : result.slot === "paper" ? "✋ Paper" : "✌️ Scissors"}
              </span>
            </p>
            <p className="text-xs text-foreground/40">
              {result.won
                ? result.slot === selectedBet
                  ? `Your ${selectedBet} matched the wheel — HIT!`
                  : selectedBet === "joker"
                  ? "Joker hit — 40:1 payout!"
                  : `Your ${selectedBet} beats ${result.slot} — WIN!`
                : selectedBet === "joker"
                ? "Joker didn't land — only 1 in 43 chance."
                : result.slot === "joker"
                ? "Joker is neutral — no one beats Joker."
                : `${result.slot.charAt(0).toUpperCase() + result.slot.slice(1)} beats your ${selectedBet}.`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BettingPanel;
