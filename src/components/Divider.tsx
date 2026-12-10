/* Section divider: thin stepped "glitch" line, like a stepped echo of the
   layout. Purple gradient, fading out at both edges. SVG scales full width. */
export default function Divider() {
  return (
    <div className="section-divider" aria-hidden="true">
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id="div-grad" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#7b5cff" stopOpacity="0" />
            <stop offset="0.18" stopColor="#7b5cff" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#b48cff" stopOpacity="0.7" />
            <stop offset="0.82" stopColor="#ff2e92" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ff2e92" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 44 H96 L124 66 H268 L292 52 H520 L548 64 H856 L884 50 H1108 L1136 62 H1348 L1372 46 H1440"
          stroke="url(#div-grad)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}
