import { useEffect, useState } from 'react';

export function useScrollDirection(threshold = 12) {
  const [scrollDirection, setScrollDirection] = useState('up');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 24);
      if (Math.abs(scrollY - lastScrollY) >= threshold) {
        setScrollDirection(scrollY > lastScrollY && scrollY > 96 ? 'down' : 'up');
        lastScrollY = scrollY > 0 ? scrollY : 0;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return { scrollDirection, isScrolled };
}
