// The live read's two limits (Adi, 2026-11-27; docs/decisions/reading.md, "The read is real"),
// both held in the store, so they hold across every server instance:
//
// - Per visitor: 5 reads in any 24 hours (rolling). A sorted set per visitor, one member per read
//   scored by its time; a read that ends in an error on our side or the API's (not a reading or a
//   failure path, which cost money) gives its slot back.
// - Monthly: $25 of API spend per calendar month (UTC), counted from each call's actual token
//   usage at list prices (price.ts). Before a read starts it reserves RESERVE_USD, and the read is
//   refused if that would pass the cap; when it ends the reservation is settled to what it
//   actually cost. So a read never starts once the month's spend is within RESERVE_USD of the cap,
//   and the cap can be passed only by a read that costs more than RESERVE_USD (a retried read at
//   the token ceiling), by that excess.
import type { Store } from "./store";

export const DAILY_READS = 5;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const MONTHLY_CAP_USD = 25;
/** A typical read costs about $0.19 (6,080 output tokens, eval/results); a retried one twice that. */
export const RESERVE_USD = 0.6;

// Dollars are counted in millionths, so the store adds integers.
const micro = (usd: number) => Math.round(usd * 1_000_000);
const KEY = {
  visitor: (id: string) => `cr:read:visitor:${id}`,
  month: (now: number) => `cr:read:spend:${new Date(now).toISOString().slice(0, 7)}`,
};

export type Slot = { ok: true; member: string } | { ok: false; retryAt: number };

/** Takes one of the visitor's reads for the last 24 hours, or says when the next one frees. */
export async function takeSlot(store: Store, visitor: string, now: number): Promise<Slot> {
  const key = KEY.visitor(visitor);
  const member = `${now}:${Math.random().toString(36).slice(2, 10)}`;
  const [, , count, , oldest] = await store.exec([
    ["ZREMRANGEBYSCORE", key, "-inf", now - DAY_MS],
    ["ZADD", key, now, member],
    ["ZCARD", key],
    ["PEXPIRE", key, DAY_MS],
    ["ZRANGE", key, 0, 0, "WITHSCORES"],
  ]);
  if (Number(count) <= DAILY_READS) return { ok: true, member };
  await store.exec([["ZREM", key, member]]);
  const oldestAt = Number((oldest as string[])[1] ?? now);
  return { ok: false, retryAt: oldestAt + DAY_MS };
}

/** Gives a slot back: the read ended in an error, not a result. */
export async function returnSlot(store: Store, visitor: string, member: string): Promise<void> {
  await store.exec([["ZREM", KEY.visitor(visitor), member]]);
}

export type Reservation = { ok: true; month: string; reserved: number } | { ok: false };

/** Reserves RESERVE_USD of this month's spend, or refuses if that would pass the cap. */
export async function reserveSpend(store: Store, now: number, capUsd = MONTHLY_CAP_USD): Promise<Reservation> {
  const month = KEY.month(now);
  const reserved = micro(RESERVE_USD);
  const [total] = await store.exec([
    ["INCRBY", month, reserved],
    ["EXPIRE", month, 40 * 24 * 60 * 60],
  ]);
  if (Number(total) <= micro(capUsd)) return { ok: true, month, reserved };
  await store.exec([["DECRBY", month, reserved]]);
  return { ok: false };
}

/** Settles a reservation to what the read actually cost (more or less than reserved). */
export async function settleSpend(store: Store, r: { month: string; reserved: number }, actualUsd: number): Promise<void> {
  const delta = micro(actualUsd) - r.reserved;
  if (delta !== 0) await store.exec([["INCRBY", r.month, delta]]);
}

/** This month's spend so far, in dollars (reservations of reads still running included). */
export async function monthSpend(store: Store, now: number): Promise<number> {
  const [value] = await store.exec([["GET", KEY.month(now)]]);
  return Number(value ?? 0) / 1_000_000;
}
