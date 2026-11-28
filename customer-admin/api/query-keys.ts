export const SCOPES = ["session"] as const;

export type Scope = (typeof SCOPES)[number];

export function queryKey(scope: Scope, ...parts: unknown[]) {
  return [scope, ...parts] as const;
}
