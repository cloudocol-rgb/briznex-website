/** Busy indicator inside a button. The button label carries the meaning; hidden under reduced motion. */
export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-4 animate-spin rounded-full border-2 border-current/45 border-t-current [animation-duration:var(--motion-spinner)] motion-reduce:hidden"
    />
  );
}
