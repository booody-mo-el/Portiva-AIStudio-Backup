import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type OrbitWorkflowStage = {
  step: string;
  label: string;
  desc: string;
};

export type PolyrhythmOrbitProps = {
  stages: ReadonlyArray<OrbitWorkflowStage>;
  brandLabel: string;
  isRtl?: boolean;
  isCompact?: boolean;
  themeMode?: 'light' | 'dark';
};

export const POLYRHYTHM_DURATION_FRAMES = 210; // 7 seconds @ 30fps
export const POLYRHYTHM_FPS = 30;

// Integer harmonic cycles per 7s loop so frame 0 === frame 210 seamlessly
const ORBIT_CYCLES = [1, 2, 3, 2] as const;
const ORBIT_DIRECTIONS = [1, -1, 1, -1] as const;

/**
 * PolyrhythmOrbitComposition
 *
 * Dedicated Remotion video composition adapting 21st-dev's polyrhythm-orbit-list
 * to Portiva's Editorial Press identity (Archival Paper, Editorial Ink,
 * Slate Pewter, Signal Vermilion, Soft Stone, Mist Gray).
 *
 * Rendered via @remotion/player in browser; never mounted directly outside
 * a Remotion context.
 */
export const PolyrhythmOrbitComposition: React.FC<PolyrhythmOrbitProps> = ({
  stages,
  brandLabel,
  isRtl = false,
  isCompact = false,
  themeMode = 'light',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const palette =
    themeMode === 'dark'
      ? {
          paper: '#141518',
          surface: '#191B1F',
          stone: '#22252A',
          mist: '#2C3037',
          ink: '#F5F3EE',
          pewter: '#A3A6AE',
          accent: '#E65A41',
          accentSoft: 'rgba(230, 90, 65, 0.14)',
        }
      : {
          paper: '#FAF8F4',
          surface: '#FFFFFF',
          stone: '#F2EFE9',
          mist: '#E2DFD7',
          ink: '#141518',
          pewter: '#4B5058',
          accent: '#C83E26',
          accentSoft: 'rgba(200, 62, 38, 0.10)',
        };

  const count = Math.max(1, stages.length);
  const stageSpan = durationInFrames / count; // 52.5 frames per stage
  const activeIndex = Math.min(count - 1, Math.floor(frame / stageSpan));
  const stageLocalFrame = frame - activeIndex * stageSpan;
  const stageProgress = Math.min(1, Math.max(0, stageLocalFrame / stageSpan));
  const loopProgress = (frame % durationInFrames) / durationInFrames;

  // Crisp harmonic spring pulse when each stage takes focus
  const beatSpring = spring({
    frame: Math.floor(stageLocalFrame),
    fps,
    config: { damping: 20, stiffness: 160, mass: 0.8 },
  });

  // Layout geometry for Desktop (1200x680) vs Compact Mobile (720x920)
  const hubX = isCompact ? width / 2 : isRtl ? width * 0.72 : width * 0.28;
  const hubY = isCompact ? 236 : height / 2;
  const radii = isCompact ? [58, 92, 126, 160] : [76, 118, 160, 202];

  // Meridian angle facing the stage list
  const anchorAngle = isCompact ? Math.PI / 2 : isRtl ? Math.PI : 0;
  const maxRadius = radii[radii.length - 1];
  const anchorX = hubX + Math.cos(anchorAngle) * maxRadius;
  const anchorY = hubY + Math.sin(anchorAngle) * maxRadius;

  // List bounding box coordinates
  const listLeft = isCompact ? 48 : isRtl ? 56 : width * 0.51;
  const listWidth = isCompact ? width - 96 : width * 0.44;
  const listTop = isCompact ? 446 : 92;
  const rowGap = 14;
  const rowHeight = isCompact ? 96 : 114;

  const fontSans = isRtl
    ? '"IBM Plex Sans Arabic", "Plus Jakarta Sans", system-ui, sans-serif'
    : '"Plus Jakarta Sans", "IBM Plex Sans Arabic", system-ui, sans-serif';
  const fontMono = '"JetBrains Mono", ui-monospace, monospace';

  // Active target anchor point on the stage list
  const activeTargetY = listTop + activeIndex * (rowHeight + rowGap) + rowHeight / 2;
  const activeTargetX = isCompact
    ? width / 2
    : isRtl
    ? listLeft + listWidth
    : listLeft;

  // Clean architectural orthogonal/curved routing path from orbital meridian to active stage card
  const midX = isCompact ? width / 2 : (anchorX + activeTargetX) / 2;
  const conduitPath = isCompact
    ? `M ${anchorX} ${anchorY} L ${anchorX} ${listTop - 22} L ${activeTargetX} ${listTop - 22}`
    : `M ${anchorX} ${anchorY} C ${midX} ${anchorY}, ${midX} ${activeTargetY}, ${activeTargetX} ${activeTargetY}`;

  // Packet dot gliding along the routing curve across the stage beat
  const packetT = interpolate(stageProgress, [0, 0.72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Cubic Bezier helper for packet coordinates (desktop) or linear (compact)
  const getConduitPoint = (t: number) => {
    if (isCompact) {
      const y = anchorY + (listTop - 22 - anchorY) * t;
      return { x: anchorX, y };
    }
    const u = 1 - t;
    const x =
      u * u * u * anchorX +
      3 * u * u * t * midX +
      3 * u * t * t * midX +
      t * t * t * activeTargetX;
    const y =
      u * u * u * anchorY +
      3 * u * u * t * anchorY +
      3 * u * t * t * activeTargetY +
      t * t * t * activeTargetY;
    return { x, y };
  };
  const packetPt = getConduitPoint(packetT);

  return (
    <AbsoluteFill
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        fontFamily: fontSans,
        overflow: 'hidden',
      }}
    >
      {/* Subtle Architectural Grid Hairlines & Registration Marks */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Framing hairlines */}
        <rect
          x={24}
          y={24}
          width={width - 48}
          height={height - 48}
          fill="none"
          stroke={palette.mist}
          strokeWidth={1}
          rx={6}
        />

        {/* Vertical division line on desktop */}
        {!isCompact && (
          <line
            x1={isRtl ? width * 0.525 : width * 0.475}
            y1={24}
            x2={isRtl ? width * 0.525 : width * 0.475}
            y2={height - 24}
            stroke={palette.mist}
            strokeWidth={1}
            strokeDasharray="3 5"
          />
        )}

        {/* Concentric Polyrhythm Orbit Rings */}
        {radii.map((radius, idx) => {
          const isActive = idx === activeIndex;
          const cycles = ORBIT_CYCLES[idx % ORBIT_CYCLES.length];
          const dir = ORBIT_DIRECTIONS[idx % ORBIT_DIRECTIONS.length];
          const arcRotDeg =
            ((dir * cycles * loopProgress * 360) % 360) + (isRtl ? 180 : 0);

          return (
            <g key={`ring-${idx}`}>
              {/* Base concentric circle */}
              <circle
                cx={hubX}
                cy={hubY}
                r={radius}
                fill="none"
                stroke={isActive ? palette.accent : palette.mist}
                strokeWidth={isActive ? 1.75 : 1}
                strokeOpacity={isActive ? 0.65 : 0.9}
              />
              {/* Calibrated rotating arc segment */}
              <circle
                cx={hubX}
                cy={hubY}
                r={radius}
                fill="none"
                stroke={isActive ? palette.accent : palette.pewter}
                strokeWidth={isActive ? 2 : 1}
                strokeOpacity={isActive ? 0.9 : 0.28}
                strokeDasharray={`${radius * 0.45} ${radius * 6}`}
                transform={`rotate(${arcRotDeg.toFixed(2)} ${hubX} ${hubY})`}
              />
            </g>
          );
        })}

        {/* Resting faint conduits to every stage */}
        {!isCompact &&
          stages.map((_, idx) => {
            const targetY = listTop + idx * (rowHeight + rowGap) + rowHeight / 2;
            const pathD = `M ${anchorX} ${anchorY} C ${midX} ${anchorY}, ${midX} ${targetY}, ${activeTargetX} ${targetY}`;
            return (
              <path
                key={`rest-conduit-${idx}`}
                d={pathD}
                fill="none"
                stroke={palette.mist}
                strokeWidth={1}
              />
            );
          })}

        {/* Active Vermilion Conduit Path + Traveling Packet Dot */}
        <path
          d={conduitPath}
          fill="none"
          stroke={palette.accent}
          strokeWidth={2}
          strokeOpacity={0.85}
        />
        <circle
          cx={anchorX}
          cy={anchorY}
          r={4}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <circle cx={packetPt.x} cy={packetPt.y} r={4.5} fill={palette.accent} />

        {/* Orbital Polyrhythm Nodes */}
        {stages.map((st, idx) => {
          const radius = radii[idx];
          const cycles = ORBIT_CYCLES[idx % ORBIT_CYCLES.length];
          const dir = ORBIT_DIRECTIONS[idx % ORBIT_DIRECTIONS.length];
          const tHit = idx / count;
          const angle =
            anchorAngle + dir * cycles * Math.PI * 2 * (loopProgress - tHit);
          const nx = hubX + Math.cos(angle) * radius;
          const ny = hubY + Math.sin(angle) * radius;
          const isActive = idx === activeIndex;
          const nodeR = isActive ? 14 + beatSpring * 5.5 : 14;

          return (
            <g key={`node-${st.step}`}>
              {/* Radial tether line when active */}
              {isActive && (
                <line
                  x1={hubX}
                  y1={hubY}
                  x2={nx}
                  y2={ny}
                  stroke={palette.accent}
                  strokeWidth={1}
                  strokeDasharray="2 3"
                  strokeOpacity={0.55}
                />
              )}
              <circle
                cx={nx}
                cy={ny}
                r={nodeR}
                fill={isActive ? palette.accent : palette.surface}
                stroke={isActive ? palette.accent : palette.ink}
                strokeWidth={isActive ? 0 : 1.5}
              />
              <text
                x={nx}
                y={ny + 4}
                textAnchor="middle"
                fill={isActive ? '#FFFFFF' : palette.ink}
                fontSize={11}
                fontWeight={700}
                fontFamily={fontMono}
              >
                {st.step}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Center Open Folio Hub Medallion */}
      <div
        style={{
          position: 'absolute',
          left: hubX - (isCompact ? 38 : 46),
          top: hubY - (isCompact ? 38 : 46),
          width: isCompact ? 76 : 92,
          height: isCompact ? 76 : 92,
          borderRadius: 9999,
          backgroundColor: palette.surface,
          border: `1.5px solid ${palette.mist}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          boxShadow: '0 8px 24px rgba(20, 21, 24, 0.06)',
        }}
      >
        <svg
          width={isCompact ? 20 : 24}
          height={isCompact ? 20 : 24}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M4 3H15.5L20 7.5V14.5H9.5V21H4V3Z"
            stroke={palette.ink}
            strokeWidth="1.9"
            strokeLinejoin="miter"
          />
          <path d="M9.5 7.5H15V10.5H9.5V7.5Z" fill={palette.ink} fillOpacity={0.14} />
          <path d="M15.5 3V7.5H20L15.5 3Z" fill={palette.accent} />
        </svg>
        <span
          style={{
            fontFamily: fontMono,
            fontSize: 10,
            fontWeight: 700,
            color: palette.pewter,
            letterSpacing: isRtl ? 0 : '0.06em',
          }}
        >
          {stages[activeIndex]?.step ?? '01'} / 0{count}
        </span>
      </div>

      {/* Top Left / Right Corner Folio Metadata */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          left: 48,
          right: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: fontMono,
          fontSize: 11,
          fontWeight: 600,
          color: palette.pewter,
          letterSpacing: isRtl ? 0 : '0.08em',
          pointerEvents: 'none',
        }}
      >
        <span>{brandLabel.toUpperCase()} · FOLIO ORBIT</span>
        <span style={{ color: palette.accent }}>
          {stages[activeIndex]?.step} · {stages[activeIndex]?.label}
        </span>
      </div>

      {/* 4 Connected Editorial Workflow Cards */}
      <div
        style={{
          position: 'absolute',
          left: listLeft,
          top: listTop,
          width: listWidth,
          display: 'flex',
          flexDirection: 'column',
          gap: rowGap,
        }}
      >
        {stages.map((st, idx) => {
          const isActive = idx === activeIndex;
          const cardScale = isActive ? 1 + 0.012 * beatSpring : 1;
          const cardOpacity = isActive
            ? interpolate(stageLocalFrame, [0, 12], [0.72, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.bezier(0.22, 1, 0.36, 1),
              })
            : 0.72;

          return (
            <div
              key={st.step}
              style={{
                position: 'relative',
                height: rowHeight,
                borderRadius: 8,
                backgroundColor: isActive ? palette.surface : palette.stone,
                border: `1px solid ${isActive ? palette.ink : palette.mist}`,
                padding: isCompact ? '14px 18px' : '16px 22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 5,
                overflow: 'hidden',
                transform: `scale(${cardScale.toFixed(4)})`,
                opacity: cardOpacity,
              }}
            >
              {/* Active left/right Signal Vermilion bar */}
              {isActive && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: isRtl ? undefined : 0,
                    right: isRtl ? 0 : undefined,
                    width: 3,
                    backgroundColor: palette.accent,
                  }}
                />
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      fontFamily: fontMono,
                      fontSize: 12,
                      fontWeight: 700,
                      color: isActive ? palette.accent : palette.pewter,
                    }}
                  >
                    {st.step}
                  </span>
                  <span
                    style={{
                      fontSize: isCompact ? 17 : 19,
                      fontWeight: 800,
                      letterSpacing: isRtl ? 0 : '0.03em',
                      color: palette.ink,
                    }}
                  >
                    {st.label}
                  </span>
                </div>

                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 1,
                    backgroundColor: isActive ? palette.accent : palette.mist,
                  }}
                />
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: isCompact ? 13 : 14,
                  lineHeight: 1.45,
                  color: palette.pewter,
                }}
              >
                {st.desc}
              </p>

              {/* Active stage progress rule */}
              {isActive && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 2,
                    backgroundColor: palette.accentSoft,
                  }}
                >
                  <div
                    style={{
                      width: `${(stageProgress * 100).toFixed(2)}%`,
                      height: '100%',
                      backgroundColor: palette.accent,
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
