/** Milliseconds before it is shown, so that it doesn't flash up for what is there at once. */
const PATIENCE = 120;

/** The window with a bar that says what is being loaded. */
export class Loading {
  private readonly root = document.querySelector<HTMLElement>(".loading")!;
  private readonly title = this.root.querySelector("b")!;
  private readonly detail = this.root.querySelector("span")!;
  private readonly bar = this.root.querySelector("progress")!;
  private wait = 0;

  /** Comes up in a moment, unless `end` is called before. */
  begin(title: string): void {
    this.title.textContent = title;
    this.detail.textContent = "";
    this.bar.hidden = false;
    this.bar.value = 0;
    clearTimeout(this.wait);
    this.wait = window.setTimeout(() => { this.root.hidden = false; }, PATIENCE);
  }
  show(detail: string, done: number, all: number): void {
    this.detail.textContent = detail;
    this.bar.max = all;
    this.bar.value = done;
  }
  end(): void {
    clearTimeout(this.wait);
    this.root.hidden = true;
  }
  /** Stays until the next `begin` or `end`. */
  fail(title: string, advice: string): void {
    clearTimeout(this.wait);
    this.title.textContent = title;
    this.detail.textContent = advice;
    this.bar.hidden = true;
    this.root.hidden = false;
  }
}
