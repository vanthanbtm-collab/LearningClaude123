import React from 'react';

const PARTICLES = [
  { left: '8%', delay: '0ms', color: '#D97757', rot: '-18deg' },
  { left: '16%', delay: '60ms', color: '#2F7D57', rot: '22deg' },
  { left: '24%', delay: '120ms', color: '#0284C7', rot: '-30deg' },
  { left: '34%', delay: '40ms', color: '#D97706', rot: '15deg' },
  { left: '44%', delay: '90ms', color: '#7C3AED', rot: '-25deg' },
  { left: '54%', delay: '20ms', color: '#D97757', rot: '28deg' },
  { left: '64%', delay: '110ms', color: '#2F7D57', rot: '-14deg' },
  { left: '74%', delay: '50ms', color: '#E11D48', rot: '24deg' },
  { left: '84%', delay: '130ms', color: '#0284C7', rot: '-20deg' },
  { left: '92%', delay: '70ms', color: '#D97706', rot: '18deg' },
];

/**
 * Pure-CSS celebratory confetti burst overlay for Match Game personal bests & passing Mock Exams.
 */
export const CelebrationBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden z-20"
    >
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            backgroundColor: p.color,
            animationDelay: p.delay,
            transform: `rotate(${p.rot})`,
          }}
          className="absolute top-0 w-2 h-3 rounded-xs opacity-0 animate-[confettiFall_1250ms_cubic-bezier(0.2,0.8,0.3,1)_forwards]"
        />
      ))}
    </div>
  );
};
