"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { scaleIngredient, scaleStep } from "@/lib/amounts";

const Scale = createContext<{
  scale: number;
  setScale: (scale: number) => void;
}>({ scale: 1, setScale() {} });

export function ScaleProvider({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1);
  return <Scale value={{ scale, setScale }}>{children}</Scale>;
}

export function ScalePicker({ scales }: { scales: number[] }) {
  const { scale, setScale } = useContext(Scale);
  return (
    <div className="scales" role="group" aria-label="Scale" data-scale={scale}>
      {scales.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === scale}
          onClick={() => setScale(option)}
        >
          {option === scale ? `[${option}x]` : ` ${option}x `}
        </button>
      ))}
    </div>
  );
}

/** The text of an ingredient, with its amount in a column of its own. */
export function Ingredient({
  html,
  column,
}: {
  html: string;
  column: boolean;
}) {
  const { scale } = useContext(Scale);
  const [amount, rest] = scaleIngredient(html, scale);
  return (
    <>
      {column && <span className="amount">{amount}</span>}
      <span dangerouslySetInnerHTML={{ __html: rest }} />
    </>
  );
}

export function Step({ html }: { html: string }) {
  const { scale } = useContext(Scale);
  return <span dangerouslySetInnerHTML={{ __html: scaleStep(html, scale) }} />;
}
