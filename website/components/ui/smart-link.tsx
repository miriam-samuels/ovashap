import Link from "next/link";
import { isExternal } from "@/constants/routes";

type SmartLinkProps = Omit<React.ComponentProps<"a">, "href"> & { href?: string };

export function SmartLink({ href, children, ...props }: SmartLinkProps) {
  if (!href) {
    return <span {...(props as React.ComponentProps<"span">)}>{children}</span>;
  }
  if (isExternal(href)) {
    const newTab = href.startsWith("http");
    return (
      <a href={href} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
