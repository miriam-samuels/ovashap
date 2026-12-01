import { QrCode } from "@phosphor-icons/react/ssr";
import { SECTIONS } from "@/constants/routes";
import { getTheApp } from "@/content/landing";
import { Container } from "@/components/layout/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PhoneFrame } from "@/components/ui/device-frames";
import { StoreBadges } from "@/components/ui/store-badges";
import { SmartLink } from "@/components/ui/smart-link";
import { EXTERNAL } from "@/constants/routes";
import phoneConvert from "@/public/mockups/phone-convert.png";
import phoneHome from "@/public/mockups/phone-home.png";

export function GetTheApp() {
  return (
    <section id={SECTIONS.getTheApp} className="bg-bg-surface pb-18 md:pb-30">
      <Container>
        <div className="flex flex-col overflow-hidden rounded-5xl bg-band-gradient lg:flex-row lg:justify-between">
          <div className="flex flex-col items-start gap-6 px-6 pt-10 md:px-12 md:pt-14 lg:w-129 lg:shrink-0 lg:box-content lg:px-18 lg:py-18">
            <Eyebrow tone="glass">{getTheApp.eyebrow}</Eyebrow>
            <h2 className="text-heading-lg font-bold text-white md:text-display-md">{getTheApp.title}</h2>
            <p className="text-body-lg text-white/85 md:text-lead-md">{getTheApp.lead}</p>
            <StoreBadges stacked />
            <SmartLink
              href={EXTERNAL.appDownload}
              className="hidden items-center gap-3.5 rounded-bubble bg-white/12 py-3 pr-4.5 pl-3 outline-none transition-colors hover:bg-white/18 focus-visible:ring-2 focus-visible:ring-white lg:flex"
            >
              <span className="grid size-16 place-items-center rounded-item bg-white text-badge">
                <QrCode aria-hidden className="size-12" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-label-sm font-semibold text-white">{getTheApp.qrTitle}</span>
                <span className="text-label-xs text-white/80">{getTheApp.qrBody}</span>
              </span>
            </SmartLink>
          </div>
          <div className="relative mx-6 mt-10 aspect-500/470 self-stretch md:mx-auto md:w-125 lg:mx-0 lg:mt-29.5 lg:mr-18 lg:self-end lg:shrink">
            <PhoneFrame
              src={phoneConvert}
              alt={getTheApp.convertAlt}
              sizes="(min-width: 768px) 222px, 44vw"
              cropped
              className="absolute top-[12.8%] left-[2%] w-[44.24%]"
            />
            <PhoneFrame
              src={phoneHome}
              alt={getTheApp.homeAlt}
              sizes="(min-width: 768px) 222px, 44vw"
              className="absolute top-0 left-[53.76%] w-[44.24%]"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
