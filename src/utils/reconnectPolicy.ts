import { DisconnectReason } from 'baileys';

const BASE_DELAY_MS = 3_000;
const MAX_DELAY_MS = 60_000;

// Codes that end the session for good: a new login is required.
const FINAL_CODES: number[] = [DisconnectReason.loggedOut, DisconnectReason.forbidden, 402, 406];

/**
 * Decides whether a closed connection should be reopened.
 *
 * 408 is ambiguous in Baileys: `connectionLost` (no server response, e.g. a network drop) and `timedOut`
 * (QR code never scanned) share it. Only a paired session can recover, so an unpaired one stays closed
 * instead of generating QR codes forever.
 */
export function shouldReconnect(statusCode: number | undefined, isPaired: boolean): boolean {
  if (FINAL_CODES.includes(statusCode)) return false;
  if (statusCode === DisconnectReason.connectionLost) return isPaired;
  return true;
}

/** Delay before the given attempt (0-based): 3s, 6s, 12s, 24s, 48s, then 60s. */
export function getReconnectDelay(attempt: number): number {
  return Math.min(BASE_DELAY_MS * 2 ** attempt, MAX_DELAY_MS);
}
