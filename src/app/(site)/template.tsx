import { ViewTransition } from "react";
import PageArrival from "@/components/site/PageArrival";

// Templates remount on every navigation, so enter/exit animations fire here
// (a layout persists and never would). Links can tag a direction with
// transitionTypes={["nav-forward" | "nav-back"]}; untagged navigations crossfade.
// The browser's Back and Forward buttons skip all of this: see PageArrival.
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
      <PageArrival>{children}</PageArrival>
    </ViewTransition>
  );
}
