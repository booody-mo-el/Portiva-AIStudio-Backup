import React, { useEffect, useRef, useState } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const STUDIO_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_TIMING = {
  pageEnter: 0.22,
  pageExit: 0.18,
  scrollReveal: 0.42,
  editorialReveal: 0.48,
  staggerChildren: 0.06,
  staggerCard: 0.36,
  sectionTransition: 0.28,
  sectionExit: 0.18,
  pillSlide: 0.24,
  modalBackdrop: 0.2,
  modalSurface: 0.26,
  hoverMicro: 0.18,
  focusMicro: 0.16,
  tapMicro: 0.08,
} as const;

export function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return fine;
}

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
      className="fixed top-0 inset-x-0 h-[2px] bg-[#C83E26] dark:bg-[#E65A41] origin-left rtl:origin-right z-50 pointer-events-none will-change-transform"
    />
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const shouldReduce = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduce ? { opacity: 1 } : { opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { duration: MOTION_TIMING.pageEnter, ease: STUDIO_EASE },
      }}
      exit={
        shouldReduce
          ? { opacity: 1 }
          : {
              opacity: 0,
              transition: { duration: MOTION_TIMING.pageExit, ease: STUDIO_EASE },
            }
      }
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 14,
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
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: MOTION_TIMING.scrollReveal, delay, ease: STUDIO_EASE }}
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
        initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: '24%' }}
        animate={{ opacity: 1, y: '0%' }}
        transition={{ duration: MOTION_TIMING.editorialReveal, delay, ease: STUDIO_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function ParallaxLayer({
  children,
  className = '',
  offset = 16,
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
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const y = useTransform(smoothProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={shouldReduce ? undefined : { y }}
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * FolioTilt3D
 *
 * Restrained editorial perspective tilt using GPU-only CSS 3D transforms.
 * Activates only on fine pointer devices with reduced-motion disabled;
 * falls back cleanly to crisp elevation / tap scale on touch screens.
 */
export function FolioTilt3D({
  children,
  className = '',
  style,
  maxTilt = 4,
  perspective = 1100,
  hoverY = -2,
  disabled = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  maxTilt?: number;
  perspective?: number;
  hoverY?: number;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const isFine = useFinePointer();
  const active3D = isFine && !shouldReduce && !disabled;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawLiftY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 300, damping: 26, mass: 0.55 });
  const rotateY = useSpring(rawRotateY, { stiffness: 300, damping: 26, mass: 0.55 });
  const y = useSpring(rawLiftY, { stiffness: 320, damping: 26, mass: 0.5 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active3D || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-py * maxTilt * 2);
    rawRotateY.set(px * maxTilt * 2);
    rawLiftY.set(hoverY);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawLiftY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      onPointerMove={active3D ? handlePointerMove : undefined}
      onPointerLeave={active3D ? handlePointerLeave : undefined}
      whileTap={shouldReduce || disabled ? undefined : { scale: 0.992, transition: { duration: MOTION_TIMING.tapMicro } }}
      style={{
        ...style,
        transformPerspective: active3D ? perspective : undefined,
        transformStyle: active3D ? 'preserve-3d' : undefined,
        rotateX: active3D ? rotateX : 0,
        rotateY: active3D ? rotateY : 0,
        y: active3D ? y : 0,
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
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
            staggerChildren: MOTION_TIMING.staggerChildren,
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
  tilt = true,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
}) {
  const shouldReduce = useReducedMotion();
  const isFine = useFinePointer();
  const ref = useRef<HTMLDivElement>(null);
  const active3D = tilt && isFine && !shouldReduce;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 300, damping: 26, mass: 0.55 });
  const rotateY = useSpring(rawRotateY, { stiffness: 300, damping: 26, mass: 0.55 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active3D || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-py * 6.5);
    rawRotateY.set(px * 6.5);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      variants={{
        hidden: shouldReduce ? { opacity: 1 } : { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: MOTION_TIMING.staggerCard, ease: STUDIO_EASE },
        },
      }}
      whileHover={
        shouldReduce
          ? undefined
          : {
              y: -3,
              transition: { duration: MOTION_TIMING.hoverMicro, ease: STUDIO_EASE },
            }
      }
      onPointerMove={active3D ? handlePointerMove : undefined}
      onPointerLeave={active3D ? handlePointerLeave : undefined}
      style={{
        transformPerspective: active3D ? 1050 : undefined,
        rotateX: active3D ? rotateX : 0,
        rotateY: active3D ? rotateY : 0,
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

const MAGNETIC_SPRING = { stiffness: 360, damping: 24, mass: 0.4 } as const;

export function StudioButton({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  title,
  style,
  magnetic = true,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  title?: string;
  style?: React.CSSProperties;
  magnetic?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const shouldReduce = useReducedMotion();
  const isFine = useFinePointer();
  const enableMagnetic = magnetic && isFine && !shouldReduce && !disabled;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
    rawX.set(dx);
    rawY.set(dy);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      title={title}
      onPointerMove={enableMagnetic ? handlePointerMove : undefined}
      onPointerLeave={enableMagnetic ? handlePointerLeave : undefined}
      style={{
        ...style,
        x: enableMagnetic ? x : 0,
        y: enableMagnetic ? y : 0,
      }}
      whileHover={
        disabled || shouldReduce
          ? undefined
          : {
              y: -1.5,
              scale: 1.012,
              transition: { duration: MOTION_TIMING.hoverMicro, ease: STUDIO_EASE },
            }
      }
      whileTap={
        disabled || shouldReduce
          ? undefined
          : {
              scale: 0.975,
              transition: { duration: MOTION_TIMING.tapMicro, ease: STUDIO_EASE },
            }
      }
      className={`group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26] dark:focus-visible:outline-[#E65A41] transition-shadow duration-150 hover:shadow-[0_8px_20px_-8px_rgba(20,21,24,0.28)] dark:hover:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55)] ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function MagneticLink({
  children,
  className = '',
  magnetic = true,
  ...props
}: LinkProps & {
  children: React.ReactNode;
  className?: string;
  magnetic?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const isFine = useFinePointer();
  const enableMagnetic = magnetic && isFine && !shouldReduce;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
    rawX.set(dx);
    rawY.set(dy);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className="inline-flex"
      onPointerMove={enableMagnetic ? handlePointerMove : undefined}
      onPointerLeave={enableMagnetic ? handlePointerLeave : undefined}
      style={{
        x: enableMagnetic ? x : 0,
        y: enableMagnetic ? y : 0,
      }}
      whileHover={
        shouldReduce
          ? undefined
          : {
              y: -1.5,
              scale: 1.012,
              transition: { duration: MOTION_TIMING.hoverMicro, ease: STUDIO_EASE },
            }
      }
      whileTap={
        shouldReduce
          ? undefined
          : {
              scale: 0.975,
              transition: { duration: MOTION_TIMING.tapMicro, ease: STUDIO_EASE },
            }
      }
    >
      <Link
        {...props}
        className={`group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26] dark:focus-visible:outline-[#E65A41] transition-shadow duration-150 hover:shadow-[0_8px_20px_-8px_rgba(20,21,24,0.22)] dark:hover:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] ${className}`}
      >
        {children}
      </Link>
    </motion.div>
  );
}
