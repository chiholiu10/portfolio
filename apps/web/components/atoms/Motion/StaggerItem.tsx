import type { PropsWithChildren } from "react";
import { m } from "motion/react";
import { useScrollReveal } from "@/components/atoms/Motion/useScrollReveal";

export const StaggerItem = ({
  children,
  index = 0,
  layout = false,
}: PropsWithChildren<{ index?: number; layout?: boolean }>) => {
  const { ref, style } = useScrollReveal<HTMLDivElement>(index);
  return (
    <m.div
      className="ui-div"
      ref={ref}
      style={style}
      layout={layout ? "position" : false}
      transition={{ layout: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
    >
      {children}
    </m.div>
  );
};
