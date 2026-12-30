import React from 'react';

const FLAKES = Array.from({ length: 34 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const r = seed / 233280;
  const left = (i * 29.7 + r * 14) % 100;
  const size = 2.5 + ((i * 7) % 4) * 1.1;
  const duration = 9 + ((i * 11) % 9);
  const delay = -((i * 1.7) % 14);
  const sway = (i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 6);
  const opacity = 0.35 + (i % 4) * 0.14;
  return { id: i, left, size, duration, delay, sway, opacity };
});

export const SnowOverlay: React.FC<{ enabled: boolean; className?: string }> = ({
  enabled,
  className = '',
}) => {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {FLAKES.map((f) => (
        <span
          key={f.id}
          className="snow-flake absolute top-0 rounded-full bg-[#FAF6EE]"
          style={
            {
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--snow-duration': `${f.duration}s`,
              '--snow-delay': `${f.delay}s`,
              '--snow-sway': `${f.sway}px`,
              '--snow-opacity': `${f.opacity}`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
