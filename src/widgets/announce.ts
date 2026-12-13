/**
 * Returns a function that writes messages to a live region once they stop
 * changing, so that a screen reader hears the result and not every step.
 */
export function announceWhenSettled(
  region: { textContent: string | null },
  delay = 600,
): (message: string) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (message) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      region.textContent = message;
    }, delay);
  };
}
