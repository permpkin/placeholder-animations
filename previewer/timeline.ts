import { titled } from "../src/preview";

/** An animation that was chosen, on a line of its own. */
export interface Line {
  /** Which part of the body it has. */
  readonly part: string;
  readonly animation: string;
  /** How long it takes, and how far it is, in seconds. */
  readonly seconds: number;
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
}
interface Row {
  readonly root: HTMLElement;
  readonly handle: HTMLInputElement;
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
  private rows: readonly Row[] = [];
  private shown = "";
  private isPlaying: boolean | null = null;

  constructor(private readonly controls: Controls) {
    this.root.className = "timeline";
    this.toggle = button("Pause", () => controls.toggle());
    this.toggle.className = "toggle";
    this.root.append(this.toggle, this.list);
    addEventListener("keydown", (e) => {
      const isTyping = e.target instanceof HTMLInputElement && e.target.type === "search";
      if (e.key !== " " || e.repeat || isTyping || (e.target instanceof HTMLElement && e.target.matches("summary"))) return;
      // Or it would also press the button that was used last.
      e.preventDefault();
      controls.toggle();
    });
  }

  /** Says whether there are other animations than the last time. */
  show(lines: readonly Line[], isPlaying: boolean): boolean {
    if (isPlaying !== this.isPlaying) {
      this.isPlaying = isPlaying;
      this.toggle.title = isPlaying ? "Pause (space)" : "Play (space)";
      this.toggle.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
      this.toggle.classList.toggle("paused", !isPlaying);
    }
    const names = lines.map(({ part, animation }) => `${part} ${animation}`).join();
    const isNew = names !== this.shown;
    if (isNew) {
      this.shown = names;
      this.rows = lines.map((line) => this.row(line));
      this.list.replaceChildren(...this.rows.map(({ root }) => root));
    }
    lines.forEach(({ now, seconds, isSeen }, i) => {
      const { root, handle, time } = this.rows[i];
      root.classList.toggle("over", !isSeen);
      handle.value = String(now);
      const text = `${now.toFixed(2)} / ${seconds.toFixed(2)} s`;
      if (time.textContent !== text) time.textContent = text;
    });
    return isNew;
  }

  private row({ part, animation, seconds, moments, canClear }: Line): Row {
    const { controls } = this;
    const title = titled(animation);
    const root = document.createElement("div");
    root.className = "line";
    const cross = button(`Clear ${title}`, () => controls.clear(part));
    cross.textContent = "\u00d7";
    cross.style.visibility = canClear ? "" : "hidden";
    const name = button(`Play ${title} again`, () => controls.again(part));
    name.className = "name";
    const label = document.createElement("small");
    label.textContent = part;
    name.append(label, title);
    const track = document.createElement("div");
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
    const time = document.createElement("span");
    root.append(cross, name, track, time);
    return { root, handle, time };
  }
}
