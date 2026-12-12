import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  animate,
  type HTMLMotionProps,
} from 'framer-motion';
import { cn } from '@/lib/utils';

export const ATELIER_EASE = [0.22, 1, 0.36, 1] as const;

interface EditorialRevealProps extends HTMLMotionProps<'div'> {
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  once?: boolean;
}

/**
 * Masked directional reveal using Safarn's atelier easing curve.
 */
export function EditorialReveal({
  children,
  className,
  delay = 0,
  direction = 'up',
  distance = 24,
  once = true,
  ...props
}: EditorialRevealProps) {
  const offset = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 },
    none: { x: 0, y: 0 },
  }[direction];

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount: 'some' }}
      transition={{ duration: 0.65, delay, ease: ATELIER_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface HoverLiftCardProps extends HTMLMotionProps<'div'> {
  lift?: number;
}

/**
 * Tactile spring card wrapper with subtle elevation on hover and press.
 */
export function HoverLiftCard({
  children,
  className,
  lift = -6,
  ...props
}: HoverLiftCardProps) {
  return (
    <motion.div
      whileHover={{ y: lift, transition: { type: 'spring', stiffness: 360, damping: 24 } }}
      whileTap={{ scale: 0.99 }}
      className={cn('will-change-transform', className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  formatter?: (val: number) => string;
  className?: string;
}

/**
 * Counts up numeric metrics smoothly when scrolled into view or when value changes.
 */
export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  duration = 1.1,
  formatter,
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(0);

  useEffect(() => {
    if (!inView) return;
    const from = prevValueRef.current;
    const controls = animate(from, value, {
      duration,
      ease: ATELIER_EASE,
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        prevValueRef.current = value;
      },
    });
    return () => controls.stop();
  }, [value, inView, duration]);

  const formatted = formatter ? formatter(displayValue) : displayValue.toLocaleString('en-IN');

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Brand compass rose SVG emblem with gentle continuous ambient rotation.
 */
export function CompassEmblem({
  className,
  size = 32,
  spinSlow = true,
}: {
  className?: string;
  size?: number;
  spinSlow?: boolean;
}) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      animate={spinSlow ? { rotate: 360 } : undefined}
      transition={
        spinSlow
          ? { duration: 48, repeat: Infinity, ease: 'linear' }
          : undefined
      }
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx="24" cy="24" r="15" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
      <path
        d="M24 5L27.5 20.5L43 24L27.5 27.5L24 43L20.5 27.5L5 24L20.5 20.5L24 5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="2.5" fill="currentColor" />
    </motion.svg>
  );
}

/**
 * Top hairline scroll progress bar with smooth spring damping for long-form pages.
 */
export function ScrollProgressBar({ className }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className={cn(
        'fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-primary via-accent to-secondary origin-left z-[60] pointer-events-none',
        className
      )}
    />
  );
}
