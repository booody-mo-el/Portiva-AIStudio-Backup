import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const EDITORIAL_CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;
export const EDITORIAL_SETTLE_EASE = [0.16, 1, 0.3, 1] as const;

export interface WordCurtainWipeProps {
  text: string;
  /** Delay before the first word's curtain begins (seconds) */
  delay?: number;
  /** Stagger between consecutive words (seconds) */
  wordStagger?: number;
  /** Duration of each word's curtain sweep (seconds) */
  duration?: number;
  /** Color of the sliding architectural curtain mask */
  curtainColor?: string;
  /** Optional accent color for the trailing/highlighted word */
  accentWordIndex?: number;
  accentClassName?: string;
  /** Direction override (true = RTL right-to-left curtain sweep) */
  isRtl?: boolean;
  /** Trigger exit curtain sweep out */
  isExiting?: boolean;
  className?: string;
  wordClassName?: string;
}

/**
 * WordCurtainWipe
 *
 * Implements the 21st-dev kinetic word-curtain-wipe mechanic using Motion:
 * each word sits inside a clipped editorial frame while an opaque architectural
 * curtain bar sweeps across (`scaleX`: 0 -> 1 -> 0) and unclips the word
 * underneath. Arabic text stays grouped by whole word (never split per letter)
 * so connected script ligatures remain intact.
 */
export function WordCurtainWipe({
  text,
  delay = 0,
  wordStagger = 0.085,
  duration = 0.54,
  curtainColor = '#C83E26',
  accentWordIndex,
  accentClassName = 'text-[#C83E26]',
  isRtl = false,
  isExiting = false,
  className = '',
  wordClassName = '',
}: WordCurtainWipeProps) {
  const shouldReduce = useReducedMotion();
  const words = text.trim().split(/\s+/).filter(Boolean);

  if (shouldReduce) {
    return (
      <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
        {words.map((word, idx) => {
          const isAccent = accentWordIndex === idx;
          return (
            <span
              key={`${word}-${idx}`}
              className={`${wordClassName} ${isAccent ? accentClassName : ''}`}
            >
              {word}
            </span>
          );
        })}
      </span>
    );
  }

  // In LTR, curtain enters from left (originX 0) and exits to right (originX 1).
  // In RTL, curtain enters from right (originX 1) and exits to left (originX 0).
  const initialClip = isRtl
    ? 'inset(0% 0% 0% 100%)'
    : 'inset(0% 100% 0% 0%)';
  const openClip = 'inset(0% 0% 0% 0%)';
  const exitClip = isRtl
    ? 'inset(0% 100% 0% 0%)'
    : 'inset(0% 0% 0% 100%)';

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => {
        const wordDelay = delay + idx * wordStagger;
        const isAccent = accentWordIndex === idx;

        return (
          <span
            key={`${word}-${idx}`}
            className="relative inline-block overflow-hidden align-baseline"
          >
            {/* Revealed typography behind the curtain */}
            <motion.span
              initial={{
                clipPath: initialClip,
                y: '14%',
                opacity: 0.01,
              }}
              animate={
                isExiting
                  ? {
                      clipPath: exitClip,
                      y: '-14%',
                      opacity: 0,
                    }
                  : {
                      clipPath: openClip,
                      y: '0%',
                      opacity: 1,
                    }
              }
              transition={
                isExiting
                  ? {
                      duration: duration * 0.68,
                      delay: idx * 0.035,
                      ease: EDITORIAL_CURTAIN_EASE,
                    }
                  : {
                      clipPath: {
                        duration,
                        delay: wordDelay + duration * 0.14,
                        ease: EDITORIAL_CURTAIN_EASE,
                      },
                      y: {
                        duration: duration * 1.15,
                        delay: wordDelay + duration * 0.14,
                        ease: EDITORIAL_SETTLE_EASE,
                      },
                      opacity: {
                        duration: 0.12,
                        delay: wordDelay + duration * 0.1,
                      },
                    }
              }
              className={`inline-block will-change-transform ${wordClassName} ${
                isAccent ? accentClassName : ''
              }`}
            >
              {word}
            </motion.span>

            {/* Sliding architectural curtain bar sweeping across the word */}
            <motion.span
              aria-hidden="true"
              initial={{
                scaleX: 0,
                originX: isRtl ? 1 : 0,
              }}
              animate={
                isExiting
                  ? {
                      scaleX: [0, 1, 0],
                      originX: isRtl ? [1, 1, 0] : [0, 0, 1],
                    }
                  : {
                      scaleX: [0, 1, 0],
                      originX: isRtl ? [1, 1, 0] : [0, 0, 1],
                    }
              }
              transition={{
                duration,
                delay: isExiting ? idx * 0.03 : wordDelay,
                times: [0, 0.45, 1],
                ease: EDITORIAL_CURTAIN_EASE,
              }}
              style={{ backgroundColor: isAccent ? '#141518' : curtainColor }}
              className="pointer-events-none absolute inset-y-[6%] inset-x-0 z-10 will-change-transform"
            />
          </span>
        );
      })}
    </span>
  );
}
