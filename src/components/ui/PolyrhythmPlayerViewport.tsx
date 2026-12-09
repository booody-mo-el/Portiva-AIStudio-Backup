import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { Pause, Play } from 'lucide-react';
import {
  POLYRHYTHM_DURATION_FRAMES,
  POLYRHYTHM_FPS,
  PolyrhythmOrbitComposition,
  PolyrhythmOrbitProps,
} from '../../video/PolyrhythmOrbitComposition';

interface PolyrhythmPlayerViewportProps extends PolyrhythmOrbitProps {
  playLabel: string;
  pauseLabel: string;
  fallback: React.ReactNode;
  isViewportActive?: boolean;
}

/**
 * PolyrhythmPlayerViewport
 *
 * Client-side browser playback wrapper for the Remotion PolyrhythmOrbitComposition
 * using @remotion/player. Keeps Remotion isolated inside its own lazy chunk so the
 * landing page stays fast to load and pauses automatically when off-screen or hidden.
 */
export default function PolyrhythmPlayerViewport({
  stages,
  brandLabel,
  isRtl = false,
  isCompact = false,
  themeMode = 'light',
  playLabel,
  pauseLabel,
  fallback,
  isViewportActive = true,
}: PolyrhythmPlayerViewportProps) {
  const playerRef = useRef<PlayerRef>(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(isViewportActive);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);

    return () => {
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    if (!isViewportActive) {
      player.pause();
    } else if (!userPausedRef.current) {
      player.play();
    }
  }, [isViewportActive]);

  const togglePlayback = () => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      userPausedRef.current = true;
      player.pause();
    } else {
      userPausedRef.current = false;
      player.play();
    }
  };

  const inputProps = useMemo<PolyrhythmOrbitProps>(
    () => ({
      stages,
      brandLabel,
      isRtl,
      isCompact,
      themeMode,
    }),
    [stages, brandLabel, isRtl, isCompact, themeMode]
  );

  const compositionWidth = isCompact ? 720 : 1200;
  const compositionHeight = isCompact ? 920 : 680;

  return (
    <div className="relative w-full">
      <div className="w-full overflow-hidden rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#141518]">
        <Player
          ref={playerRef}
          component={PolyrhythmOrbitComposition}
          inputProps={inputProps}
          durationInFrames={POLYRHYTHM_DURATION_FRAMES}
          fps={POLYRHYTHM_FPS}
          compositionWidth={compositionWidth}
          compositionHeight={compositionHeight}
          loop
          autoPlay={isViewportActive}
          controls={false}
          clickToPlay={false}
          acknowledgeRemotionLicense
          errorFallback={() => fallback}
          style={{
            width: '100%',
            height: 'auto',
            aspectRatio: `${compositionWidth} / ${compositionHeight}`,
            display: 'block',
          }}
        />
      </div>

      {/* Discreet Playback Control */}
      <div className="mt-3 flex items-center justify-end">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? pauseLabel : playLabel}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] text-xs font-mono font-semibold text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:border-[#141518] dark:hover:border-[#A3A6AE] transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="w-3 h-3 text-[#C83E26] dark:text-[#E65A41]" />
              <span>{pauseLabel}</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-[#C83E26] dark:text-[#E65A41]" />
              <span>{playLabel}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
