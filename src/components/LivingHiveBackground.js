import React from "react";

// HIVE — Living Dashboard Background
// A field of translucent 3D hexagons that never stop drifting, rotating,
// and rescaling — each on its own independent, randomized animation loop,
// so the dashboard always feels alive and never repeats the same frame twice.
// Pure CSS 3D transforms (no WebGL, no extra libraries) — safe to run
// behind real dashboard content without hurting performance.

const HEX_COUNT = 14;

function seededHexes() {
  const hexes = [];
  for (let i = 0; i < HEX_COUNT; i++) {
    hexes.push({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      size: 40 + Math.random() * 90,
      duration: 18 + Math.random() * 22, // 18s–40s, all different so nothing syncs
      delay: -Math.random() * 30,
      opacity: 0.05 + Math.random() * 0.12,
      hue: Math.random() > 0.5 ? "#F2A93B" : "#E8922B",
    });
  }
  return hexes;
}

export default function LivingHiveBackground({ children }) {
  const hexes = React.useMemo(seededHexes, []);

  return (
    <div className="relative min-h-screen bg-[#1A1B23] overflow-hidden">
      <style>{`
        @keyframes hiveDrift {
          0%   { transform: translate3d(0, 0, 0) rotate3d(1, 1, 0, 0deg) scale(1); }
          25%  { transform: translate3d(30px, -40px, 60px) rotate3d(1, 1, 0, 90deg) scale(1.15); }
          50%  { transform: translate3d(-20px, 30px, -40px) rotate3d(0, 1, 1, 180deg) scale(0.9); }
          75%  { transform: translate3d(-40px, -20px, 30px) rotate3d(1, 0, 1, 270deg) scale(1.1); }
          100% { transform: translate3d(0, 0, 0) rotate3d(1, 1, 0, 360deg) scale(1); }
        }
        @keyframes hiveGlowShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .hive-bg-glow {
          background: linear-gradient(120deg, #1A1B23, #23242E, #1A1B23, #2a2411);
          background-size: 300% 300%;
          animation: hiveGlowShift 25s ease-in-out infinite;
        }
      `}</style>

      {/* slow shifting ambient gradient */}
      <div className="hive-bg-glow absolute inset-0" style={{ perspective: "1000px" }} />

      {/* field of drifting 3D hexagons */}
      <div className="absolute inset-0" style={{ perspective: "1200px" }}>
        {hexes.map((h) => (
          <svg
            key={h.id}
            viewBox="0 0 100 100"
            className="absolute"
            style={{
              top: `${h.top}%`,
              left: `${h.left}%`,
              width: h.size,
              height: h.size,
              opacity: h.opacity,
              animation: `hiveDrift ${h.duration}s ease-in-out infinite`,
              animationDelay: `${h.delay}s`,
              transformStyle: "preserve-3d",
            }}
          >
            <polygon
              points="50,4 93,27 93,73 50,96 7,73 7,27"
              fill="none"
              stroke={h.hue}
              strokeWidth="2"
            />
          </svg>
        ))}
      </div>

      {/* actual dashboard content sits above the animated layer */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}