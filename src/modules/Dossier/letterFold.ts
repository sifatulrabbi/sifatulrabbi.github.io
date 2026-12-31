/** Where a letter creases: the top, both folds and the bottom of the part in view. */
export function foldLines({
  scrolled,
  viewHeight,
  sheetHeight,
}: {
  scrolled: number;
  viewHeight: number;
  sheetHeight: number;
}): number[] {
  const visible = Math.min(viewHeight, sheetHeight - scrolled);
  return [0, 1, 2, 3].map((n) => scrolled + (visible * n) / 3);
}

export function foldInThirds(fold: HTMLElement, scroller: HTMLElement) {
  const sheet = fold.querySelector<HTMLElement>(".fold-sheet");
  foldLines({
    scrolled: scroller.scrollTop,
    viewHeight: scroller.clientHeight,
    sheetHeight: sheet?.offsetHeight ?? 0,
  }).forEach((line, n) => fold.style.setProperty(`--t${n}`, `${line}px`));
}

export function creaseAtFolds(fold: HTMLElement) {
  for (const n of [1, 2]) {
    const line = fold.style.getPropertyValue(`--t${n}`);
    fold.style.setProperty(`--crease${n}`, line);
  }
}
