import React from "react";
import RouletteWheel3D from "./RouletteWheel3D";

export type SlotType = "rock" | "paper" | "scissors" | "joker";

export interface RouletteSlot {
  type: SlotType;
  index: number;
}

const buildSlots = (): RouletteSlot[] => {
  const pattern: SlotType[] = [];
  const types: SlotType[] = ["rock", "paper", "scissors"];
  for (let i = 0; i < 14; i++) {
    types.forEach((t) => pattern.push(t));
  }
  // Joker sits near the middle (keeps your previous layout)
  pattern.splice(21, 0, "joker");
  return pattern.map((type, index) => ({ type, index }));
};

export const SLOTS = buildSlots();

interface RouletteWheelProps {
  onSpinEnd: (result: RouletteSlot) => void;
  spinning: boolean;
  onSpinStart: () => void;
  disabled: boolean;
}

/**
 * Photorealistic-ish 3D wheel (R3F) with a "real"-feeling ball settle.
 *
 * IMPORTANT: This file keeps the same exports/props as before, so the rest of the game
 * does not need to change.
 */
const RouletteWheel: React.FC<RouletteWheelProps> = (props) => {
  return <RouletteWheel3D {...props} slots={SLOTS} />;
};

export default RouletteWheel;
