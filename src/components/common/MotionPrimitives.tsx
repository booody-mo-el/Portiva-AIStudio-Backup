import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const STUDIO_EASE = [0.16, 1, 0.3, 1] as const;

export function ReadingProgressRule() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 inset-x-0 h-[2px] bg-[#C83E26] dark:bg-[#E65A41] origin-left rtl:origin-right z-50 pointer-events-none"
    />
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const shouldReduce = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduce ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={shouldReduce ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.22, ease: STUDIO_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const shouldReduce = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay, ease: STUDIO_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const shouldReduce = useReducedMotion();
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: '28%' }}
        animate={{ opacity: 1, y: '0%' }}
        transition={{ duration: 0.48, delay, ease: STUDIO_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function ParallaxLayer({
  children,
  className = '',
  offset = 32,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={shouldReduce ? undefined : { y }} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}

export function StaggerContainer({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.045,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduce = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: shouldReduce ? { opacity: 1 } : { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.28, ease: STUDIO_EASE },
        },
      }}
      whileHover={shouldReduce ? undefined : { y: -2, transition: { duration: 0.16, ease: STUDIO_EASE } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StudioButton({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  title,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  title?: string;
  style?: React.CSSProperties;
}) {
  const shouldReduce = useReducedMotion();
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      title={title}
      style={style}
      whileHover={disabled || shouldReduce ? undefined : { scale: 1.015 }}
      whileTap={disabled || shouldReduce ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.14, ease: STUDIO_EASE }}
      className={className}
    >
      {children}
    </motion.button>
  );
}
