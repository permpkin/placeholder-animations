import type { Triple } from "../src";
import type { WeaponName } from "./weapons";

/** What an assistant can ask the page to show, through the MCP server of `npm run dev`. What is left out stays as it is. */
export interface Wish {
  readonly body?: string;
  /** Empty for none, as with a hit. */
  readonly torso?: string;
  readonly hit?: string;
  readonly weapon?: WeaponName | "none" | "fitting";
  /** Seconds into everything that plays. */
  readonly time?: number;
  readonly playing?: boolean;
  readonly camera?: { readonly position: Triple; readonly target: Triple };
}
export interface PageState {
  readonly body: string;
  readonly bodyTime: number;
  readonly torso: string | null;
  readonly torsoTime: number | null;
  readonly hit: string | null;
  readonly hitTime: number | null;
  readonly weapon: string;
  readonly isPlaying: boolean;
  readonly camera: { readonly position: readonly number[]; readonly target: readonly number[]; readonly fov: number };
}
export interface Ask {
  readonly id: number;
  readonly wish: Wish;
}
export interface Answer {
  readonly id: number;
  /** Is the page in front of somebody? */
  readonly isSeen: boolean;
  readonly state: PageState;
}
export const ASK = "animations:ask";
export const ANSWER = "animations:answer";

/** Lets an assistant see what the page shows, and change it. Only while Vite serves the page: a built one has nobody to answer. */
export function answerAssistants({ show, state }: { show(wish: Wish): Promise<void>; state(): PageState }): void {
  import.meta.hot?.on(ASK, async ({ id, wish }: Ask) => {
    await show(wish);
    import.meta.hot?.send(ANSWER, { id, isSeen: document.visibilityState === "visible", state: state() } satisfies Answer);
  });
}
