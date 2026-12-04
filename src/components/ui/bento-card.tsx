import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "lucide-react";
import type { ReactNode } from "react";

// Admin card in the Motion v2 style (same look as the public site's .bcard).
export const BentoCard = ({
  withArrow = false,
  className,
  children,
}: {
  withArrow?: boolean;
  children?: ReactNode;
  className?: string;
}) => (
  <div className="group border-line bg-surface hover:border-line-strong relative h-full overflow-hidden rounded-[20px] border transition-colors duration-300">
    {withArrow && (
      <ArrowUpRightIcon className="text-faint group-hover:text-neon absolute top-3 right-3 z-10 size-5 transition-colors" />
    )}
    {children && (
      <div className={cn("relative grid overflow-hidden", className)}>
        {children}
      </div>
    )}
  </div>
);
