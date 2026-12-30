/**
 * Whether a page may be fetched before it is asked for. Someone on a metered or very
 * slow connection did not ask for speculation.
 */
export function mayWarm(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  if (connection?.saveData) return false;
  return !(connection?.effectiveType && /^(slow-)?2g$/.test(connection.effectiveType));
}

/** After whatever the page is busy with. */
export function whenIdle(run: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(run, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, 400);
  return () => clearTimeout(id);
}
