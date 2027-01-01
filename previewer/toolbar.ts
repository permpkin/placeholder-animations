import { iconOf } from "../src/preview";

/** A bar above the view with buttons that are either on or off. */
export function toolbar(toggles: readonly { readonly title: string; readonly isOn: boolean; readonly set: (isOn: boolean) => void }[]): HTMLElement {
  const root = document.createElement("div");
  root.className = "toolbar";
  root.setAttribute("role", "toolbar");
  root.setAttribute("aria-label", "View");
  for (const { title, isOn, set } of toggles) {
    const button = document.createElement("button");
    const words = document.createElement("span");
    words.textContent = title;
    button.append(iconOf(title)!, words);
    button.title = title;
    button.setAttribute("aria-label", title);
    button.ariaPressed = String(isOn);
    button.addEventListener("click", () => {
      const next = button.ariaPressed !== "true";
      button.ariaPressed = String(next);
      set(next);
    });
    root.append(button);
  }
  return root;
}
