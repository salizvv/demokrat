import { useMemo } from 'react';

export function SnowLayer() {
  const flakes = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const size = 4 + (i % 5);
      return {
        id: i,
        size,
        left: `${((i * 4.1 + (i % 4) * 1.7) % 98).toFixed(1)}%`,
        opacity: (0.45 + (i % 5) * 0.1).toFixed(2),
        duration: `${(10 + (i % 7) * 1.6).toFixed(1)}s`,
        delay: `-${((i * 1.4) % 14).toFixed(1)}s`,
      };
    });
  }, []);

  return (
    <div id="snow-layer" aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            left: flake.left,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}
