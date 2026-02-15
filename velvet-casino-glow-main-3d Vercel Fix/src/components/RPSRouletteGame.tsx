import React, { useState, useCallback } from "react";
import RouletteWheel, { type SlotType, type RouletteSlot } from "./RouletteWheel";
import BettingPanel from "./BettingPanel";
import ConfettiRain from "./ConfettiRain";

// RPS win logic: rock beats scissors, scissors beats paper, paper beats rock
const doesBetWin = (bet: SlotType, result: SlotType): boolean => {
  if (bet === "joker") return result === "joker";
  if (result === "joker") return false;
  if (bet === result) return true; // "hit"
  // "beat" — bet beats result in RPS
  if (bet === "rock" && result === "scissors") return true;
  if (bet === "scissors" && result === "paper") return true;
  if (bet === "paper" && result === "rock") return true;
  return false;
};

const RPSRouletteGame: React.FC = () => {
  const [balance, setBalance] = useState(1000);
  const [selectedBet, setSelectedBet] = useState<SlotType | null>(null);
  const [betAmount, setBetAmount] = useState(25);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{
    slot: SlotType;
    won: boolean;
    payout: number;
  } | null>(null);

  const handleSpinStart = useCallback(() => {
    if (!selectedBet || betAmount > balance) return;
    setSpinning(true);
    setResult(null);
    setBalance((prev) => prev - betAmount);
  }, [selectedBet, betAmount, balance]);

  const handleSpinEnd = useCallback(
    (slot: RouletteSlot) => {
      setSpinning(false);
      if (!selectedBet) return;

      const won = doesBetWin(selectedBet, slot.type);
      const multiplier = selectedBet === "joker" ? 40 : 1.5;
      const payout = won ? Math.floor(betAmount * multiplier) : 0;

      if (won) {
        setBalance((prev) => prev + payout);
      }

      setResult({ slot: slot.type, won, payout });
    },
    [selectedBet, betAmount]
  );

  const canSpin = selectedBet !== null && betAmount <= balance && !spinning;

  return (
    <div className="relative flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:gap-16 lg:justify-center">
      <ConfettiRain active={result?.won === true} />
      <RouletteWheel
        onSpinEnd={handleSpinEnd}
        spinning={spinning}
        onSpinStart={handleSpinStart}
        disabled={!canSpin}
      />
      <BettingPanel
        selectedBet={selectedBet}
        onSelectBet={setSelectedBet}
        betAmount={betAmount}
        onBetAmountChange={setBetAmount}
        balance={balance}
        disabled={spinning}
        result={result}
      />
    </div>
  );
};

export default RPSRouletteGame;
