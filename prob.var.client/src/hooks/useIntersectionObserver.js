import { useEffect, useRef } from 'react';

export function useIntersectionObserver(callback, options = {}) {
  const targetRef = useRef(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            callback();
          }
        });
      },
      { threshold: 0.1, rootMargin: '200px', ...options }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [callback, options.threshold, options.rootMargin]);

  return targetRef;
}
