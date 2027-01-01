import { iconOf } from "./icons";

/** A button, and whether it is the one in use, if it can be. */
export type Choice = readonly [label: string, run: () => void, isOn?: () => boolean];
/** A heading that opens, with buttons and more headings in it. */
export interface Branch {
  readonly title: string;
  /** Is it open from the beginning? */
  readonly isOpen?: boolean;
  readonly choices?: readonly Choice[];
  readonly branches?: readonly Branch[];
}
interface Button {
  readonly root: HTMLButtonElement;
  /** What the filter looks at: the headings that it is under, too. */
  readonly words: string;
  readonly isOn?: () => boolean;
}
interface Section {
  readonly root: HTMLDetailsElement;
  readonly buttons: readonly Button[];
  /** Those with the same one close each other. */
  readonly siblings: string;
}

/** The name of an animation as a button says it. */
export const titled = (animation: string): string => {
  const words = animation.replaceAll("-", " ");
  return words[0].toUpperCase() + words.slice(1);
};

let panels = 0;

/** A menu of headings that open, with a field that leaves only the buttons with every word in them. */
export class Panel {
  private readonly id = `panel-${panels++}`;
  private readonly sections: Section[] = [];
  private readonly top: Section[] = [];
  private readonly buttons: Button[] = [];
  /** What is in the menu from top to bottom: titles and sections. */
  private readonly rows: HTMLElement[] = [];
  private readonly titles: { readonly root: HTMLElement; readonly from: number }[] = [];
  private groups = 0;
  /** Which headings were open before something was typed. */
  private opened: ReadonlySet<Section> | null = null;

  /** `key` goes to the field from anywhere on the page. */
  constructor(private readonly label = "Filter", private readonly key: string | null = null) {}

  add(...branches: readonly Branch[]): void {
    // Each title has sections that only close each other.
    const among = `${this.id}-top-${this.titles.length}`;
    for (const branch of branches) {
      const section = this.section(branch, among, "");
      this.top.push(section);
      this.rows.push(section.root);
    }
    this.refresh();
  }
  /** A title above the branches that are added next. */
  title(text: string): void {
    const root = document.createElement("h2");
    root.append(...[iconOf(text), text].filter((it) => it !== null));
    this.rows.push(root);
    this.titles.push({ root, from: this.top.length });
  }

  /** Marks the buttons that are in use. For whenever that changes without a click here. */
  refresh(): void {
    for (const { root, isOn } of this.buttons) if (isOn) root.ariaPressed = String(isOn());
  }

  /** Everything in one element, once all branches are there. `first` goes above the field, and `second` below it. */
  build(first: readonly HTMLElement[], second: readonly HTMLElement[]): HTMLElement {
    const root = document.createElement("div");
    root.className = "panel";
    root.append(...first, ...this.filter(), ...second, ...this.rows);
    return root;
  }

  private section({ title, isOpen = false, choices = [], branches = [] }: Branch, siblings: string, above: string): Section {
    const words = `${above} ${title}`.toLowerCase();
    const own = choices.map(([label, run, isOn]): Button => {
      const root = document.createElement("button");
      root.textContent = label;
      root.addEventListener("click", () => {
        run();
        this.refresh();
      });
      return { root, words: `${words} ${label.toLowerCase()}`, isOn };
    });
    this.buttons.push(...own);
    const root = document.createElement("details");
    root.name = siblings;
    root.open = isOpen;
    // Headings of its own come first, because there are fewer of them.
    const among = `${this.id}-${this.groups++}`;
    const inside = branches.map((branch) => this.section(branch, among, words));
    const buttons = [...inside.flatMap((section) => section.buttons), ...own];
    const heading = document.createElement("summary");
    const count = document.createElement("span");
    count.textContent = String(buttons.length);
    heading.append(...[iconOf(title), title, count].filter((it) => it !== null));
    root.append(heading, ...inside.map((section) => section.root), ...own.map((button) => button.root));
    const section = { root, buttons, siblings };
    this.sections.push(section);
    return section;
  }

  /** Enter presses the first button that is left. */
  private filter(): readonly HTMLElement[] {
    const { label, key } = this;
    const field = document.createElement("input");
    field.type = "search";
    field.placeholder = key ? `${label} ( ${key} )` : label;
    field.setAttribute("aria-label", label);
    const nothing = document.createElement("p");
    nothing.textContent = "Nothing has that name.";
    nothing.hidden = true;
    const filter = (): void => {
      const words = field.value.toLowerCase().split(/[\s-]+/).filter(Boolean);
      const isFiltering = words.length > 0;
      if (isFiltering) this.opened ??= new Set(this.sections.filter(({ root }) => root.open));
      for (const button of this.buttons) button.root.hidden = !words.every((word) => button.words.includes(word));
      for (const section of this.sections) {
        const { root, buttons, siblings } = section;
        root.hidden = buttons.every((button) => button.root.hidden);
        // All that is left can be seen at once.
        root.name = isFiltering ? "" : siblings;
        if (isFiltering) root.open = true;
        else if (this.opened) root.open = this.opened.has(section);
      }
      this.titles.forEach(({ root, from }, i) => { root.hidden = this.top.slice(from, this.titles[i + 1]?.from).every((section) => section.root.hidden); });
      if (!isFiltering) this.opened = null;
      nothing.hidden = this.buttons.some(({ root }) => !root.hidden);
    };
    field.addEventListener("input", filter);
    field.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.top.flatMap(({ buttons }) => buttons).find(({ root }) => !root.hidden)?.root.click();
      if (e.key !== "Escape") return;
      field.value = "";
      filter();
      field.blur();
    });
    if (key) addEventListener("keydown", (e) => {
      if (e.key !== key || e.target instanceof HTMLInputElement) return;
      e.preventDefault();
      field.select();
    });
    const around = document.createElement("label");
    around.append(iconOf("Search")!, field);
    return [around, nothing];
  }
}
