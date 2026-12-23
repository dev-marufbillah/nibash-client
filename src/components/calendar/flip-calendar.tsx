"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function todayKey(): string {
  const now = new Date();
  return toKey(now.getFullYear(), now.getMonth(), now.getDate());
}

interface FlipCalendarProps {
  value: string;
  onChange: (dateKey: string) => void;
  label?: string;
}

/**
 * Shared "Flip Desk Calendar": a month grid styled like a desk calendar
 * page. Changing months flips the page (Motion rotateX); reduced-motion
 * visitors get a plain swap. Past dates are disabled.
 */
export function FlipCalendar({ value, onChange, label = "Choose a date" }: FlipCalendarProps) {
  const reduce = useReducedMotion();
  const today = todayKey();
  const initial = useMemo(() => {
    const parsed = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (parsed) {
      return { year: Number(parsed[1]), month: Number(parsed[2]) - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [cursor, setCursor] = useState(initial);

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    // Monday-first offset (JS getDay: Sunday=0)
    const lead = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const list: Array<{ key: string; day: number } | null> = [];
    for (let i = 0; i < lead; i += 1) list.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push({ key: toKey(cursor.year, cursor.month, d), day: d });
    }
    return list;
  }, [cursor]);

  const now = new Date();
  const isCurrentMonth = cursor.year === now.getFullYear() && cursor.month === now.getMonth();

  function shift(delta: number) {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  const monthKey = `${cursor.year}-${cursor.month}`;

  return (
    <div className="w-full max-w-sm">
      <p className="mb-1.5 text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase">
        {label}
      </p>
      <div className="border border-ink/15 bg-white">
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
          <button
            type="button"
            onClick={() => shift(-1)}
            disabled={isCurrentMonth}
            aria-label="Previous month"
            className="rounded-full border border-ink/20 px-3 py-1 text-sm transition-colors hover:border-bronze hover:text-bronze disabled:opacity-35 disabled:hover:border-ink/20 disabled:hover:text-ink"
          >
            ←
          </button>
          <p className="font-display text-base tracking-wide text-ink uppercase" aria-live="polite">
            {MONTHS[cursor.month]} {cursor.year}
          </p>
          <button
            type="button"
            onClick={() => shift(1)}
            aria-label="Next month"
            className="rounded-full border border-ink/20 px-3 py-1 text-sm transition-colors hover:border-bronze hover:text-bronze"
          >
            →
          </button>
        </div>

        <motion.div
          key={monthKey}
          initial={reduce ? false : { rotateX: 16, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformPerspective: 700, transformOrigin: "top center" }}
          className="px-3 py-3"
        >
          <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label={label}>
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[10px] font-semibold tracking-[0.18em] text-ink/45 uppercase"
              >
                {day}
              </span>
            ))}
            {cells.map((cell, index) => {
              if (!cell) return <span key={`empty-${index}`} aria-hidden="true" />;
              const disabled = cell.key < today;
              const selected = cell.key === value;
              const isToday = cell.key === today;
              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  aria-label={`${MONTHS[cursor.month]} ${cell.day}, ${cursor.year}${isToday ? " (today)" : ""}`}
                  onClick={() => onChange(cell.key)}
                  className={`aspect-square rounded-full text-sm transition-colors ${
                    selected
                      ? "bg-ink font-semibold text-paper"
                      : disabled
                        ? "cursor-not-allowed text-ink/25"
                        : "text-ink hover:bg-bronze/15"
                  } ${isToday && !selected ? "ring-1 ring-bronze" : ""}`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </motion.div>

        <p className="border-t border-ink/10 px-4 py-2.5 text-xs text-ink/55" aria-live="polite">
          {value
            ? `Selected: ${value}`
            : `Pick a date from ${today} onwards.`}
        </p>
      </div>
    </div>
  );
}
