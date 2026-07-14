import { ICONS } from "./icons.js";

// Renders a colored SVG illustration as-is (each icon carries its own fills).
export default function Icon({ id, className = "", style }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: ICONS[id] || "" }}
    />
  );
}
