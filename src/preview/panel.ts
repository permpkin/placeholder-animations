/** Buttons under a heading, which the filter hides together once none is left. */
interface Section {
  readonly root: HTMLElement;
  readonly buttons: readonly HTMLButtonElement[];
}

/** The name of an animation as a button says it. */
export const titled = (animation: string): string => {
  const words = animation.replaceAll("-", " ");
  return words[0].toUpperCase() + words.slice(1);
};

/** A list of buttons in groups, with a field that leaves only those with every word in it. */
export class Panel {
  private readonly sections: Section[] = [];

  /** `stays` marks the button as the one in use until another of its group is pressed. */
  group(title: string, stays: boolean, choices: readonly (readonly [label: string, run: () => void])[]): void {
    const heading = document.createElement("h2");
    heading.textContent = title;
    const buttons = choices.map(([label, run]) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.addEventListener("click", () => {
        run();
        if (stays) for (const other of buttons) other.ariaPressed = String(other === button);
      });
      return button;
    });
    const root = document.createElement("section");
    root.append(heading, ...buttons);
    this.sections.push({ root, buttons });
  }

  /** Everything in one element, once all groups are there. `first` goes above the field, and `second` below it. */
  build(first: readonly HTMLElement[], second: readonly HTMLElement[]): HTMLElement {
    const root = document.createElement("div");
    root.className = "panel";
    root.append(...first, ...this.filter(), ...second, ...this.sections.map((section) => section.root));
    return root;
  }

  /** Enter presses the first button that is left. */
  private filter(): readonly HTMLElement[] {
    const { sections } = this;
    const field = document.createElement("input");
    field.type = "search";
    field.placeholder = "Filter ( / )";
    field.setAttribute("aria-label", "Filter");
    const nothing = document.createElement("p");
    nothing.textContent = "Nothing has that name.";
    nothing.hidden = true;
    const filter = (): void => {
      const words = field.value.toLowerCase().split(/[\s-]+/);
      for (const { root, buttons } of sections) {
        for (const button of buttons) {
          const name = button.textContent.toLowerCase();
          button.hidden = !words.every((word) => name.includes(word));
        }
        root.hidden = buttons.every(({ hidden }) => hidden);
      }
      nothing.hidden = sections.some(({ root }) => !root.hidden);
    };
    field.addEventListener("input", filter);
    field.addEventListener("keydown", (e) => {
      if (e.key === "Enter") sections.flatMap(({ buttons }) => buttons).find(({ hidden }) => !hidden)?.click();
      if (e.key !== "Escape") return;
      field.value = "";
      filter();
      field.blur();
    });
    addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.target === field) return;
      e.preventDefault();
      field.select();
    });
    return [field, nothing];
  }
}
