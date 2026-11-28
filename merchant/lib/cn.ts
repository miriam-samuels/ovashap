import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-sm",
            "heading-lg",
            "heading-md",
            "heading-sm",
            "heading-xs",
            "title-lg",
            "title-md",
            "title-sm",
            "label-lg",
            "label-md",
            "label-sm",
            "label-xs",
            "label-2xs",
            "caption-md",
            "caption-sm",
            "overline-sm",
            "overline-xs",
            "paragraph-md",
            "paragraph-sm",
            "paragraph-xs",
            "wordmark",
            "wordmark-lg",
            "wordmark-md",
            "wordmark-hero",
            "avatar-hero",
          ],
        },
      ],
      shadow: [{ shadow: ["menu", "popover", "thumb", "xxl", "tab-bar", "float"] }],
      "inset-shadow": [{ "inset-shadow": ["glass"] }],
      rounded: [{ rounded: ["item", "bubble"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
