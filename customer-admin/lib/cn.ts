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
            "heading-2xs",
            "page-title",
            "auth-title",
            "card-title",
            "caption-main",
            "caption-xs",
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
      shadow: [{ shadow: ["menu", "popover", "thumb", "xxl", "tab-bar", "float", "kpi", "dropdown", "row-menu"] }],
      "inset-shadow": [{ "inset-shadow": ["glass"] }],
      rounded: [{ rounded: ["item", "bubble", "card", "modal"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
