/**
 * Amber marker stroke under a heading that draws itself as the heading scrolls into view (CSS
 * scroll-driven; drawn in full where that isn't supported or motion is reduced).
 */
export function Scribble() {
  return (
    <svg aria-hidden="true" className="scribble" viewBox="0 0 220 14" preserveAspectRatio="none">
      <path pathLength={1} d="M3 9.5C34 5 63 11.5 98 7.5S168 4 217 8" />
    </svg>
  );
}
