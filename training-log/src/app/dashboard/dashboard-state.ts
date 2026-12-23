import type { Dashboard } from "./load-dashboard.ts";

export type DashboardState =
  | { readonly kind: "loading" }
  | { readonly kind: "ready"; readonly dashboard: Dashboard }
  | { readonly kind: "failed"; readonly error: Error };
