"use client";

import { Check, Cookie, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { setCookieConsent, useCookieConsent } from "@/lib/cookie-consent";
import { Button } from "@/ui/Button";

export function CookieConsent() {
  const consent = useCookieConsent();
  const [reopened, setReopened] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const visible = consent === null || reopened;

  function close() {
    setReopened(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!reopened) {
      return;
    }
    panel.current?.focus({ preventScroll: true });
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && panel.current?.contains(document.activeElement)) {
        close();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [reopened]);

  return (
    <>
      <Button
        aria-expanded={visible}
        onClick={(event) => {
          trigger.current = event.currentTarget;
          setReopened(true);
        }}
        size="sm"
        type="button"
        variant="ghost"
      >
        <Cookie aria-hidden className="size-4" />
        Cookie settings
      </Button>
      {visible ? (
        <section
          aria-label="Cookie settings"
          className="fixed inset-x-2 bottom-2 z-50 flex flex-col gap-2 rounded-xl border border-foreground/20 bg-background px-3 py-2 text-foreground shadow-lg sm:right-auto sm:bottom-5 sm:left-5 sm:max-w-sm sm:p-4"
          ref={panel}
          tabIndex={-1}
        >
          <div className="flex items-start gap-2">
            <Cookie aria-hidden className="mt-0.5 size-5 shrink-0" />
            <p className="grow text-sm/snug">
              Choose whether to allow optional cookies. You can change your choice in the footer.
            </p>
            {consent === null ? null : (
              <Button
                aria-label="Close cookie settings"
                className="size-8 shrink-0 p-0"
                onClick={close}
                size="sm"
                type="button"
                variant="ghost"
              >
                <X aria-hidden className="size-4" />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["denied", "granted"] as const).map((choice) => (
              <Button
                aria-pressed={consent === choice}
                className="h-10 border-foreground/25"
                key={choice}
                onClick={() => {
                  setCookieConsent(choice);
                  close();
                }}
                size="sm"
                type="button"
                variant="secondary"
              >
                {consent === choice ? <Check aria-hidden className="size-4" /> : null}
                {choice === "granted" ? "Accept" : "Decline"}
              </Button>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
