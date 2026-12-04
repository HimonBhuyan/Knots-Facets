import { useState, useEffect, useRef, useCallback, RefObject } from 'react';

/**
 * Enables automatic horizontal carousel scrolling with touch-pause
 * and active slide dot tracking exclusively on mobile viewports (<= 768px).
 */
export function useMobileAutoCarousel(
  containerRef: RefObject<HTMLDivElement | null>,
  itemCount: number,
  intervalMs = 3200
) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pausedUntilRef = useRef(0);
  const isUserTouchingRef = useRef(false);

  const scrollToSlide = useCallback(
    (index: number) => {
      const container = containerRef.current;
      if (!container || itemCount === 0) return;
      const safeIndex = ((index % itemCount) + itemCount) % itemCount;
      const children = container.children;
      const target = children[safeIndex] as HTMLElement | undefined;
      if (!target) return;

      const left = target.offsetLeft - container.offsetLeft;
      container.scrollTo({ left, behavior: 'smooth' });
      setActiveIndex(safeIndex);
    },
    [containerRef, itemCount]
  );

  // Track active slide on manual swipe
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (window.innerWidth > 768) return;
      const children = Array.from(container.children) as HTMLElement[];
      if (children.length === 0) return;

      const scrollLeft = container.scrollLeft + container.offsetLeft;
      let closestIdx = 0;
      let minDist = Infinity;
      children.forEach((child, idx) => {
        const dist = Math.abs(child.offsetLeft - scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    };

    const handleTouchStart = () => {
      isUserTouchingRef.current = true;
    };

    const handleTouchEnd = () => {
      isUserTouchingRef.current = false;
      pausedUntilRef.current = Date.now() + 4500;
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    container.addEventListener('pointerdown', handleTouchStart, { passive: true });
    container.addEventListener('pointerup', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('scroll', handleScroll);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('pointerdown', handleTouchStart);
      container.removeEventListener('pointerup', handleTouchEnd);
    };
  }, [containerRef]);

  // Auto-advance timer on mobile screens
  useEffect(() => {
    if (itemCount <= 1) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const timer = window.setInterval(() => {
      if (window.innerWidth > 768) return;
      if (document.hidden) return;
      if (isUserTouchingRef.current) return;
      if (Date.now() < pausedUntilRef.current) return;

      setActiveIndex(prev => {
        const next = (prev + 1) % itemCount;
        const container = containerRef.current;
        if (container) {
          const target = container.children[next] as HTMLElement | undefined;
          if (target) {
            container.scrollTo({
              left: target.offsetLeft - container.offsetLeft,
              behavior: 'smooth'
            });
          }
        }
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [containerRef, itemCount, intervalMs]);

  return {
    activeIndex,
    goToSlide: (idx: number) => {
      pausedUntilRef.current = Date.now() + 4500;
      scrollToSlide(idx);
    }
  };
}
