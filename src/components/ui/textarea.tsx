
import * as React from "react";

import { cn } from "@/lib/utils/utils";

/**
 * Reusable styled textarea component.
 *
 * @param props - Native textarea props.
 * @returns The styled textarea element.
 */
const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[80px] w-full rounded-md border border-[#E8D8C3] bg-white px-3 py-2 text-sm text-[#4B3621] shadow-sm placeholder:text-[#806B56]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A87945] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
});

Textarea.displayName = "Textarea";

export { Textarea };
