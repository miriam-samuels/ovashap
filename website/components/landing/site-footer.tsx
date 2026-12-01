import { InstagramLogo, LinkedinLogo, XLogo } from "@phosphor-icons/react/ssr";
import { ROUTES } from "@/constants/routes";
import { footer, nav } from "@/content/landing";
import { cn } from "@/lib/cn";
import { Container } from "@/components/layout/container";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { StoreBadges } from "@/components/ui/store-badges";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const socialIcons = { x: XLogo, linkedin: LinkedinLogo, instagram: InstagramLogo } as const;

export function SiteFooter() {
  return (
    <footer className="bg-ink pt-14 pb-10 md:pt-20">
      <Container className="flex flex-col gap-9 md:gap-14">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="flex flex-col items-start gap-5 lg:w-85">
            <SmartLink href={ROUTES.home} aria-label={nav.home} className="rounded-md text-white outline-none focus-visible:ring-2 focus-visible:ring-primary-base">
              <Logo className="h-6.5" />
            </SmartLink>
            <p className="text-body-md text-ink-text">{footer.blurb}</p>
            <StoreBadges />
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-4 lg:gap-x-16">
            {footer.columns.map((column) => (
              <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3.5">
                <h2 className="text-label-sm font-semibold text-white">{column.title}</h2>
                <ul className="flex flex-col gap-3.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <SmartLink
                        href={link.href}
                        className={cn(
                          "rounded-sm text-body-md whitespace-nowrap text-ink-text",
                          link.href && "outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-primary-base",
                        )}
                      >
                        {link.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="h-px bg-white/10" />
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="text-label-sm text-ink-text-soft">{footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle label={footer.theme} />
            {footer.socials.map((social) => {
              const Glyph = socialIcons[social.network];
              return (
                <SmartLink
                  key={social.network}
                  href={social.href}
                  aria-label={social.label}
                  className="grid size-10 place-items-center rounded-full bg-white/8 text-white outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-primary-base"
                >
                  <Glyph aria-hidden className="size-4.5" />
                </SmartLink>
              );
            })}
          </div>
        </div>
      </Container>
    </footer>
  );
}
