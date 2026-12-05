import { describe, expect, it } from 'vitest';
import { resolveScrollAction } from '../../app/scrollRestoration';

describe('Global Route Scroll Restoration (ScrollManager)', () => {
  it('resets scroll to top (0, 0) on PUSH navigation from scrolled landing page to Get Started (/operator/new-session)', () => {
    const saved = new Map([['landing-key', 1420]]);
    const action = resolveScrollAction({
      hash: '',
      key: 'new-session-key',
      navigationType: 'PUSH',
      savedPositions: saved,
    });
    expect(action).toEqual({ type: 'top' });
  });

  it('resets scroll to top on REPLACE navigation without hash', () => {
    const action = resolveScrollAction({
      hash: '',
      key: 'operator-key',
      navigationType: 'REPLACE',
      savedPositions: new Map(),
    });
    expect(action).toEqual({ type: 'top' });
  });

  it('scrolls to target section on cross-route hash navigation (e.g. /#scheme)', () => {
    const action = resolveScrollAction({
      hash: '#scheme',
      key: 'landing-scheme-key',
      navigationType: 'PUSH',
      savedPositions: new Map(),
    });
    expect(action).toEqual({ type: 'hash', id: 'scheme' });
  });

  it('restores previous scroll position on browser Back/Forward (POP) when saved', () => {
    const saved = new Map([['landing-key', 980]]);
    const action = resolveScrollAction({
      hash: '',
      key: 'landing-key',
      navigationType: 'POP',
      savedPositions: saved,
    });
    expect(action).toEqual({ type: 'restore', top: 980 });
  });

  it('restores hash section on POP when no scrollY was saved for that entry', () => {
    const action = resolveScrollAction({
      hash: '#features',
      key: 'unknown-key',
      navigationType: 'POP',
      savedPositions: new Map(),
    });
    expect(action).toEqual({ type: 'hash', id: 'features' });
  });
});
