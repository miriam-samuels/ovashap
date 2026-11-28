import { Public_Sans } from "next/font/google";

export const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  display: "swap",
});

export const fontVariables = publicSans.variable;
