"use client";

import { useActionState } from "react";
import { cn } from "@/lib/cn";
import { subscribe } from "@/lib/effect/actions";
import { subscriptionDemo } from "@/lib/home";
import { Button } from "./Button";

type FormState = { success: boolean; error?: string; email?: string } | null;

function reloadPage() {
  window.location.reload();
}

export function ContactForm() {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(subscribe, null);

  if (state?.success) {
    return (
      <div
        className={cn(
          "rounded-lg border border-green-200 bg-green-50 p-4 text-center",
          "dark:border-green-800 dark:bg-green-950"
        )}
      >
        <p className="text-sm text-green-800 dark:text-green-200">
          ✅ The email format is valid. No subscription was created.
        </p>
        <Button className="mt-2" onClick={reloadPage} size="sm" variant="ghost">
          Try another email
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <div className="text-center">
        <h3 className="font-semibold">{subscriptionDemo.title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{subscriptionDemo.description}</p>
      </div>

      <div className="space-y-2">
        <input
          className={cn(
            "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm",
            "focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none",
            "dark:border-gray-600 dark:bg-gray-800"
          )}
          name="email"
          placeholder="your.email@example.com"
          type="email"
        />
        {state?.error !== undefined && (
          <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
        )}
      </div>

      <Button className="w-full" disabled={isPending} size="sm" type="submit">
        {isPending ? "Checking..." : "Check email"}
      </Button>
    </form>
  );
}
