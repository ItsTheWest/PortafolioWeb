import React, { useEffect, useRef, useState } from 'react';
import './ScrollReveal.css';

export interface ScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
}

/**
 * Reusable scroll-reveal hook using IntersectionObserver.
 * Keeps DOM flat (no wrapper div needed) so sibling :hover dimming stays intact.
 */
export function useScrollReveal<T extends HTMLElement = HTMLLIElement>({
  threshold = 0.08,
  rootMargin = '0px 0px -40px 0px',
}: ScrollRevealOptions = {}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(node);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.unobserve(node);
  }, [threshold, rootMargin]);

  return { ref, isVisible };
}

interface ScrollRevealProps {
  children: React.ReactNode;
  animation?: 'fade-up' | 'fade-left' | 'fade-right' | 'zoom-in';
  duration?: number;
  delay?: number;
  threshold?: number;
  rootMargin?: string;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  animation = 'fade-up',
  duration = 0.65,
  delay = 0,
  threshold = 0.08,
  rootMargin = '0px 0px -40px 0px',
  className = '',
}) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ threshold, rootMargin });

  const style: React.CSSProperties = {
    transitionDuration: `${duration}s`,
    transitionDelay: `${delay}s`,
  };

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${animation} ${isVisible ? 'is-visible' : ''} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
};
