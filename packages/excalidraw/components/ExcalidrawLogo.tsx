import "./ExcalidrawLogo.scss";

const LogoIcon = () => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="ExcalidrawLogo-icon"
  >
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="2.25"
    />
    <rect
      x="9"
      y="10"
      width="10"
      height="8"
      rx="2.5"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <rect
      x="22"
      y="22"
      width="10"
      height="8"
      rx="2.5"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle
      cx="27"
      cy="13.5"
      r="3.2"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M19 14H23.2M14 18V26H21.2M27 16.8V21.2"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LogoText = () => (
  <svg
    viewBox="0 0 264 42"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    className="ExcalidrawLogo-text"
    aria-label="ResearchDraw"
  >
    <text
      x="2"
      y="31"
      fill="currentColor"
      fontFamily="Inter, system-ui, -apple-system, sans-serif"
      fontSize="31"
      fontWeight="700"
      letterSpacing="-0.03em"
    >
      Research
      <tspan fontWeight="500" opacity="0.78">
        Draw
      </tspan>
    </text>
  </svg>
);

type LogoSize = "xs" | "small" | "normal" | "large" | "custom" | "mobile";

interface LogoProps {
  size?: LogoSize;
  withText?: boolean;
  style?: React.CSSProperties;
  /**
   * If true, the logo will not be wrapped in a Link component.
   * The link prop will be ignored as well.
   * It will merely be a plain div.
   */
  isNotLink?: boolean;
}

export const ExcalidrawLogo = ({
  style,
  size = "small",
  withText,
}: LogoProps) => {
  return (
    <div className={`ExcalidrawLogo is-${size}`} style={style}>
      <LogoIcon />
      {withText && <LogoText />}
    </div>
  );
};
