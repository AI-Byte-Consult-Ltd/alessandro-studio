// Striped market-stall awning with a scalloped edge.
const Awning = () => (
  <svg className="block h-6 w-full drop-shadow-[0_3px_2px_rgba(0,0,0,0.18)]" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="awning" width="56" height="24" patternUnits="userSpaceOnUse">
        <rect width="28" height="24" fill="hsl(356 70% 40%)" />
        <rect x="28" width="28" height="24" fill="hsl(40 60% 98%)" />
      </pattern>
      <mask id="scallop">
        <rect width="100%" height="10" fill="#fff" />
        <pattern id="scallops" width="28" height="24" patternUnits="userSpaceOnUse">
          <ellipse cx="14" cy="10" rx="14" ry="13" fill="#fff" />
        </pattern>
        <rect width="100%" height="24" fill="url(#scallops)" />
      </mask>
    </defs>
    <rect width="100%" height="24" fill="url(#awning)" mask="url(#scallop)" />
  </svg>
);

export default Awning;
