import { titled } from "../src/preview";

/** Something that was chosen and can be taken away again. */
export interface Chosen {
  /** Which part of the body it has. */
  readonly part: string;
  readonly animation: string;
  /** Can it be seen now? It may be over, or something else may need the same part. */
  readonly isSeen: boolean;
  readonly again: () => void;
  /** Without this there is no cross. */
  readonly clear?: () => void;
}

/** What was chosen, as a row above the view: its name plays it again, and its cross ends it. */
export class Playing {
  readonly root = document.createElement("div");
  private shown = "";

  constructor() {
    this.root.className = "playing";
  }

  /** Says whether anything has changed since the last time. */
  show(all: readonly Chosen[]): boolean {
    const now = JSON.stringify(all);
    if (now === this.shown) return false;
    this.shown = now;
    this.root.replaceChildren(...all.map(({ part, animation, isSeen, again, clear }) => {
      const chip = document.createElement("div");
      chip.classList.toggle("over", !isSeen);
      const name = document.createElement("button");
      const label = document.createElement("small");
      label.textContent = part;
      name.append(label, titled(animation));
      name.title = "Play it again";
      name.addEventListener("click", again);
      chip.append(name);
      if (clear) {
        const cross = document.createElement("button");
        cross.textContent = "\u00d7";
        cross.setAttribute("aria-label", `Clear ${titled(animation)}`);
        cross.addEventListener("click", clear);
        chip.append(cross);
      }
      return chip;
    }));
    return true;
  }
}
