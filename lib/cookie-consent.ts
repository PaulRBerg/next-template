import "client-only";

import { Result, Schema } from "effect";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "cookie-consent";
const Choice = Schema.Literals(["granted", "denied"]);
const decodeChoice = Schema.decodeUnknownResult(Choice);

export type CookieConsent = typeof Choice.Type | null;

let fallback: CookieConsent = null;
const listeners = new Set<() => void>();

function getConsent(): CookieConsent {
  if (fallback !== null) {
    return fallback;
  }
  try {
    const result = decodeChoice(window.localStorage.getItem(STORAGE_KEY));
    return Result.isSuccess(result) ? result.success : null;
  } catch {
    return null;
  }
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function onStorage(event: StorageEvent) {
  if (
    event.storageArea === window.localStorage &&
    (event.key === STORAGE_KEY || event.key === null)
  ) {
    fallback = null;
    notify();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function setCookieConsent(choice: typeof Choice.Type) {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
    fallback = null;
  } catch {
    // A failed write must still override any previously stored choice in this tab.
    fallback = choice;
  }
  notify();
}

export function useCookieConsent() {
  return useSyncExternalStore(subscribe, getConsent, () => undefined);
}
