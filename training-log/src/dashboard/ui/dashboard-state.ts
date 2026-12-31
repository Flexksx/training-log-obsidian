import type { Dashboard } from "../core/index.ts";

export type DashboardState =
  | { readonly kind: "loading" }
  | { readonly kind: "ready"; readonly dashboard: Dashboard }
  | { readonly kind: "failed"; readonly error: Error };
