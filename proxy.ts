import type { NextRequest } from "next/server";
import { passwordGate } from "@/lib/password-gate";

// Keep coverage for static assets, optimized images, APIs and Server Actions.
export function proxy(request: NextRequest) {
  return passwordGate(request, process.env);
}
