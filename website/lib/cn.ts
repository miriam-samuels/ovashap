import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-xl",
            "display-lg",
            "display-md",
            "display-sm",
            "heading-xl",
            "heading-lg",
            "heading-md",
            "heading-sm",
            "heading-xs",
            "figure",
            "title-xl",
            "title-lg",
            "title-md",
            "lead-lg",
            "lead-md",
            "quote",
            "body-lg",
            "body-md",
            "label-xl",
            "label-lg",
            "label-md",
            "label-sm",
            "label-xs",
            "caption-md",
            "caption-sm",
            "caption-xs",
            "overline",
          ],
        },
      ],
      shadow: [{ shadow: ["nav", "float", "card", "panel", "thumb", "device"] }],
      rounded: [{ rounded: ["item", "tile", "bubble"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
