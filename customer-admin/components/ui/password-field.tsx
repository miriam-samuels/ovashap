"use client";

import { Eye, EyeSlash, type Icon, Lock } from "@phosphor-icons/react";
import { useState } from "react";
import { TextField } from "@/components/ui/form-controls";

const eyeSizes = { md: "size-5", lg: "size-6", xl: "size-6" } as const;

export function PasswordField({
  reveal = true,
  autoComplete = "new-password",
  icon = Lock,
  ...props
}: Omit<React.ComponentProps<typeof TextField>, "type" | "leadingIcon" | "trailing"> & {
  reveal?: boolean;
  icon?: Icon;
}) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      autoComplete={autoComplete}
      leadingIcon={icon}
      trailing={
        reveal ? (
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
            disabled={props.disabled}
            className="grid size-8 place-items-center rounded-full text-text-soft outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base disabled:text-text-disabled"
          >
            {shown ? (
              <EyeSlash aria-hidden className={eyeSizes[props.size ?? "md"]} />
            ) : (
              <Eye aria-hidden className={eyeSizes[props.size ?? "md"]} />
            )}
          </button>
        ) : undefined
      }
    />
  );
}
