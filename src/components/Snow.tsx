// Gentle CSS snowfall. Hidden for people who prefer reduced motion (see index.css).
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 53) % 100,
  size: 4 + ((i * 7) % 6),
  duration: 9 + ((i * 13) % 12),
  delay: -((i * 17) % 20),
  drift: ((i % 5) - 2) * 25,
  opacity: 0.45 + ((i * 3) % 5) / 10,
}));

const Snow = () => (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    {FLAKES.map((f, i) => (
      <span
        key={i}
        className="snowflake absolute top-0 rounded-full bg-white"
        style={{
          left: `${f.left}%`,
          width: f.size,
          height: f.size,
          opacity: f.opacity,
          animation: `snowfall ${f.duration}s linear ${f.delay}s infinite`,
          ["--drift" as string]: `${f.drift}px`,
          boxShadow: "0 0 6px rgba(255,255,255,0.8)",
        }}
      />
    ))}
  </div>
);

export default Snow;
