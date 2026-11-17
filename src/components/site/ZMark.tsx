// <Z> mark paths from the <zg0ul> wordmark (viewBox 0 0 1100 500).
export const LOGO = {
  leftBracket:
    "M160.613,418.166,15.588,253.4V210.989L159.522,64.339v82.175L72.459,232.978l88.154,99.4Z",
  z: "M318.584,367.06l13.247-14.525-.024,16.892.026,53.773H182.421V396.978l77.094-282.025H196.723l-11.031,10.44V59.871H328.536V86.194L250.119,367.058l53.877,0Z",
  rightBracket:
    "M938.028,418.166V332.377l88.223-99.4-87.132-86.464V64.339l143.934,146.65V253.4Z",
};

/** The collapsed <Z> mark used in the nav and footer. */
export default function ZMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="10 55 490 375"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d={LOGO.leftBracket} />
      <path d={LOGO.z} />
      <path d={LOGO.rightBracket} transform="translate(-588 0)" />
    </svg>
  );
}
