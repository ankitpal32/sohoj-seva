/**
 * Pure decision helper for route-level scroll behaviour.
 * - POP (browser Back/Forward): restores saved scrollY for location.key if available.
 * - PUSH / REPLACE with #hash: scrolls target section into view.
 * - PUSH / REPLACE without #hash: resets scroll to top (0, 0).
 */
export function resolveScrollAction({
  hash,
  key,
  navigationType,
  savedPositions,
}) {
  if (navigationType === 'POP' && savedPositions?.has(key)) {
    return { type: 'restore', top: savedPositions.get(key) };
  }

  const targetId = typeof hash === 'string' ? hash.replace(/^#/, '') : '';
  if (targetId) {
    return { type: 'hash', id: targetId };
  }

  if (navigationType === 'POP') {
    return { type: 'noop' };
  }

  return { type: 'top' };
}
