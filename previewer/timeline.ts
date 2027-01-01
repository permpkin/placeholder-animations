import { iconOf, titled } from "../src/preview";

/** An animation that was chosen, on a line of its own. */
export interface Line {
  /** Which part of the body it has. */
  readonly part: string;
  readonly animation: string;
  /** How long it takes, or null for what has no end and can't be gone through, and how far it is, in seconds. */
  readonly seconds: number | null;
  readonly now: number;
  /** The seconds of its key moments. */
  readonly moments: readonly number[];
  /** Can it be seen now? It may be over, or something else may need the same part. */
  readonly isSeen: boolean;
  /** Without this there is no cross. */
  readonly canClear: boolean;
}
/** What the timeline does with the lines, which it names by their part. */
export interface Controls {
  again(part: string): void;
  clear(part: string): void;
  /** Goes to some seconds after the animation began. */
  seek(part: string, seconds: number): void;
  /** Everything stands still while somebody has a handle. */
  hold(isHeld: boolean): void;
  toggle(): void;
  /** Takes an injury away. */
  heal(injury: string): void;
}
interface Row {
  readonly root: HTMLElement;
  readonly handle: HTMLInputElement | null;
  readonly time: HTMLElement;
}

function button(label: string, run: () => void): HTMLButtonElement {
  const it = document.createElement("button");
  it.setAttribute("aria-label", label);
  it.title = label;
  it.addEventListener("click", run);
  return it;
}

/** Seconds. A handle stops this far before the end, where the next animation or the next round begins. */
const BEFORE_END = 0.001;

/** What is playing, as lines above each other at the bottom of the view: a cross, the name, which plays it again, and a handle to drag through it. */
export class Timeline {
  readonly root = document.createElement("div");
  private readonly toggle: HTMLButtonElement;
  private readonly list = document.createElement("div");
  /** Injuries, beside each other above the lines. */
  private readonly injuries = document.createElement("div");
  private rows: readonly Row[] = [];
  private shown = "";
  private isPlaying: boolean | null = null;

  constructor(private readonly controls: Controls) {
    this.root.className = "timeline";
    this.toggle = button("Pause", () => controls.toggle());
    this.toggle.className = "toggle";
    this.injuries.className = "injuries";
    this.root.append(this.injuries, this.toggle, this.list);
    addEventListener("keydown", (e) => {
      const isTyping = e.target instanceof HTMLInputElement && e.target.type === "search";
      if (e.key !== " " || e.repeat || isTyping || (e.target instanceof HTMLElement && e.target.matches("summary"))) return;
      // Or it would also press the button that was used last.
      e.preventDefault();
      controls.toggle();
    });
  }

  /** A button for each, which takes it away. */
  hurt(injuries: readonly string[]): void {
    this.injuries.replaceChildren(...injuries.map((injury) => {
      const title = titled(injury);
      const it = button(`Heal ${title}`, () => this.controls.heal(injury));
      it.append(iconOf("Injuries")!, title, iconOf("Clear")!);
      return it;
    }));
  }

  show(lines: readonly Line[], isPlaying: boolean): void {
    if (isPlaying !== this.isPlaying) {
      this.isPlaying = isPlaying;
      this.toggle.title = isPlaying ? "Pause (space)" : "Play (space)";
      this.toggle.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
      this.toggle.replaceChildren(iconOf(isPlaying ? "Pause" : "Play")!);
    }
    const names = lines.map(({ part, animation }) => `${part} ${animation}`).join();
    if (names !== this.shown) {
      this.shown = names;
      this.rows = lines.map((line) => this.row(line));
      this.list.replaceChildren(...this.rows.map(({ root }) => root));
    }
    lines.forEach(({ now, seconds, isSeen }, i) => {
      const { root, handle, time } = this.rows[i];
      root.classList.toggle("over", !isSeen);
      if (handle) handle.value = String(now);
      const text = seconds === null ? `${now.toFixed(2)} s` : `${now.toFixed(2)} / ${seconds.toFixed(2)} s`;
      if (time.textContent !== text) time.textContent = text;
    });
  }

  private row({ part, animation, seconds, moments, canClear }: Line): Row {
    const { controls } = this;
    const title = titled(animation);
    const root = document.createElement("div");
    root.className = "line";
    const cross = button(`Clear ${title}`, () => controls.clear(part));
    cross.append(iconOf("Clear")!);
    cross.style.visibility = canClear ? "" : "hidden";
    const name = button(`Play ${title} again`, () => controls.again(part));
    name.className = "name";
    const label = document.createElement("small");
    label.textContent = part;
    const words = document.createElement("b");
    words.textContent = title;
    name.append(iconOf(part)!, label, words);
    const track = document.createElement("div");
    const time = document.createElement("span");
    root.append(cross, name, track, time);
    if (seconds === null) return { root, handle: null, time };
    track.className = "track";
    const marks = document.createElement("div");
    marks.append(...moments.map((moment) => {
      const mark = document.createElement("i");
      mark.style.left = `${(moment / seconds) * 100}%`;
      return mark;
    }));
    const handle = document.createElement("input");
    Object.assign(handle, { type: "range", min: "0", max: String(seconds), step: "any" });
    handle.setAttribute("aria-label", `Time in ${title}`);
    handle.addEventListener("input", () => controls.seek(part, Math.min(Number(handle.value), seconds - BEFORE_END)));
    handle.addEventListener("pointerdown", () => controls.hold(true));
    for (const end of ["pointerup", "pointercancel"] as const) handle.addEventListener(end, () => controls.hold(false));
    track.append(marks, handle);
    return { root, handle, time };
  }
}
