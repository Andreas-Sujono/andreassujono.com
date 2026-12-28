import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { activeStopAt, journey, nearestStopIndex, STOPS, TOTAL_UNITS } from './journey';

const CURTAIN_MS = 260;
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(REDUCED_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(REDUCED_QUERY);
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function useJourney(mainRef: RefObject<HTMLElement | null>, reduced: boolean) {
  const [active, setActive] = useState(0);
  const [jumping, setJumping] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const update = () => {
      const u = window.scrollY / (main.offsetHeight / TOTAL_UNITS);
      const nearest = nearestStopIndex(u);
      journey.reduced = reduced;
      journey.target = reduced ? STOPS[nearest].view : u;
      setActive(reduced ? nearest : activeStopAt(u));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(main);
    return () => {
      window.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [mainRef, reduced]);

  const goTo = useCallback(
    (index: number) => {
      const jump = () => {
        const main = mainRef.current;
        if (!main) return;
        const { view } = STOPS[index];
        window.scrollTo({ top: view * (main.offsetHeight / TOTAL_UNITS), behavior: 'instant' });
        journey.u = view;
        setJumping(false);
      };
      window.clearTimeout(timer.current);
      if (reduced) {
        jump();
        return;
      }
      setJumping(true);
      timer.current = window.setTimeout(jump, CURTAIN_MS);
    },
    [mainRef, reduced],
  );

  return { active, goTo, jumping };
}
