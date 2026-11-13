import { ViewTransition } from "react";

// Templates remount on every navigation, so enter/exit animations fire here
// (a layout persists and never would). Links can tag a direction with
// transitionTypes={["nav-forward" | "nav-back"]}; untagged navigations crossfade.
export default function SiteTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition
      enter={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "page",
      }}
      exit={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "page",
      }}
      default="none"
    >
      <div>{children}</div>
    </ViewTransition>
  );
}
