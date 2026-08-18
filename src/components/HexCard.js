import React, { useRef, useState } from "react";

// HIVE — 3D "Hex-Tilt" Skill Card
// Tilts toward the cursor using CSS 3D transforms, with a hexagonal
// light facet (echoing the HIVE logo) that sweeps across on hover.

function HexCard({ skill }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  function handleMove(e) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rotateY = (px - 0.5) * 16;
    const rotateX = (0.5 - py) * 16;
    setStyle({
      transform: `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03,1.03,1.03)`,
    });
    setGlow({ x: px * 100, y: py * 100, active: true });
  }

  function handleLeave() {
    setStyle({ transform: "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)" });
    setGlow((g) => ({ ...g, active: false }));
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        ...style,
        transition: style.transform?.includes("scale3d(1,1,1)")
          ? "transform 500ms cubic-bezier(0.22,1,0.36,1)"
          : "transform 80ms linear",
        background: "linear-gradient(155deg, #23242E 0%, #1A1B23 100%)",
        transformStyle: "preserve-3d",
      }}
      className="relative w-72 rounded-2xl border border-white/10 p-5 cursor-pointer overflow-hidden shadow-xl"
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(180px circle at ${glow.x}% ${glow.y}%, rgba(242,169,59,0.18), transparent 60%)`,
        }}
      />
      <svg
        className="absolute -top-2 -right-2 w-16 h-16 opacity-90"
        viewBox="0 0 100 100"
        style={{ transform: "translateZ(30px)" }}
      >
        <polygon points="50,4 93,27 93,73 50,96 7,73 7,27" fill="none" stroke="#F2A93B" strokeWidth="1.5" opacity="0.35" />
        <polygon points="50,4 93,27 50,50" fill="#F2A93B" opacity="0.9" />
        <polygon points="93,27 93,73 50,50" fill="#E8922B" opacity="0.7" />
        <polygon points="50,50 93,73 50,96" fill="#C97514" opacity="0.55" />
      </svg>

      <div style={{ transform: "translateZ(24px)" }}>
        <span
          className="inline-block text-[10px] tracking-wide font-semibold px-2 py-0.5 rounded-full mb-3"
          style={{
            background: skill.tag === "Swap" ? "rgba(242,169,59,0.15)" : "rgba(255,255,255,0.08)",
            color: skill.tag === "Swap" ? "#F2A93B" : "#B7B9C4",
          }}
        >
          {skill.tag}
        </span>
        <h3 className="text-white text-lg font-semibold mb-1">{skill.name}</h3>
        <p className="text-gray-400 text-sm mb-4">{skill.provider}</p>
        <div className="flex items-center justify-between">
          <span className="text-[#F2A93B] font-medium text-sm">{skill.rate}</span>
          <span className="text-gray-400 text-sm">★ {skill.rating}</span>
        </div>
      </div>
    </div>
  );
}

export default HexCard;