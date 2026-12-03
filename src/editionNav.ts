import { shiftUtcDay, utcTodayKey } from "./editions";

export function formatEditionShort(dayKey: string) {
  const [y, m, d] = dayKey.split("-").map(Number);
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  const mon = months[(m || 1) - 1];
  const nowY = Number(utcTodayKey().slice(0, 4));
  if (y === nowY) return `${mon} ${d}`;
  return `${mon} ${d}, ${y}`;
}

export function createEditionNav(opts: {
  setEditionDay: (day: string) => void;
  setPaperPage: (page: string) => void;
  setBidForDay: (day: string) => void;
  todayKey: string;
  editionCursorKey: string;
  yesterdayKey: string;
  tomorrowKey: string;
  minPastKey: string;
  maxOpenKey: string;
}) {
  const {
    setEditionDay,
    setPaperPage,
    setBidForDay,
    todayKey,
    editionCursorKey,
    yesterdayKey,
    tomorrowKey,
    minPastKey,
    maxOpenKey,
  } = opts;

  function pickEditionDay(day: string) {
    setEditionDay(day);
    setPaperPage("A");
    if (day > todayKey) setBidForDay(day);
  }

  function stepEditionPast() {
    const next =
      editionCursorKey > yesterdayKey
        ? yesterdayKey
        : shiftUtcDay(editionCursorKey, -1);
    if (next < minPastKey) return;
    pickEditionDay(next);
  }

  function stepEditionFuture() {
    const next =
      editionCursorKey < tomorrowKey
        ? tomorrowKey
        : shiftUtcDay(editionCursorKey, 1);
    if (next > maxOpenKey) return;
    pickEditionDay(next);
  }

  return { pickEditionDay, stepEditionPast, stepEditionFuture };
}