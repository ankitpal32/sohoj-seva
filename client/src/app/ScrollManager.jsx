import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { resolveScrollAction } from './scrollRestoration';

export default function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const savedPositionsRef = useRef(new Map());
  const activeKeyRef = useRef(location.key);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const recordScroll = () => {
      savedPositionsRef.current.set(activeKeyRef.current, window.scrollY || 0);
    };

    window.addEventListener('scroll', recordScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', recordScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    activeKeyRef.current = location.key;

    const action = resolveScrollAction({
      hash: location.hash,
      key: location.key,
      navigationType,
      savedPositions: savedPositionsRef.current,
    });

    if (action.type === 'top') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } else if (action.type === 'restore') {
      window.scrollTo({ top: action.top, left: 0, behavior: 'instant' });
    } else if (action.type === 'hash' && typeof document !== 'undefined') {
      const target = document.getElementById(action.id);
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    }
  }, [location.pathname, location.search, location.hash, location.key, navigationType]);

  return null;
}
