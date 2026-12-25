import React, { useEffect, useRef } from 'react';

const MouseSpotlight: React.FC = () => {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = spotlightRef.current;
    if (!el) return;

    let rafId: number | null = null;
    let lastX = -1000;
    let lastY = -1000;

    const update = () => {
      el.style.background = `radial-gradient(600px at ${lastX}px ${lastY}px, rgba(14, 165, 233, 0.11), transparent 80%)`;
      rafId = null;
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={spotlightRef} className="v5-spotlight" aria-hidden="true" />;
};

export default MouseSpotlight;
