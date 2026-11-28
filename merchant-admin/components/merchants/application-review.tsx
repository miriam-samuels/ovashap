"use client";

import { CalendarBlank, Envelope, Globe, Link as LinkIcon, Palette, Phone, Storefront, User } from "@phosphor-icons/react";
import { toMerchant, useMerchantAccount } from "@/api/merchants/merchants";
import { ReviewHeader } from "@/components/merchants/review-header";
import { StorefrontPreview } from "@/components/merchants/storefront-preview";
import { Card, CardHeading } from "@/components/ui/card";
import { DetailCard, DetailList, DetailRow } from "@/components/ui/detail-card";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { whiteTextRating } from "@/lib/color";
import { PageSkeleton } from "@/components/ui/skeleton";

export function ApplicationReview({ id }: { id: string }) {
  const query = useMerchantAccount(id);

  if (query.error) {
    return (
      <Card className="items-start gap-1 p-6">
        <p className="text-label-md font-semibold text-text-strong">We couldn’t open this application</p>
        <p className="text-paragraph-sm text-text-sub">{query.error.message}</p>
      </Card>
    );
  }
  if (!query.data) return <PageSkeleton title={false} />;

  const merchant = toMerchant(query.data.merchant);
  const application = merchant.application!;

  return (
    <>
      <ReviewHeader
        id={merchant.id}
        status={merchant.status}
        name={merchant.name}
        initials={merchant.initials}
        logo={merchant.logo}
        brandColor={application.brandColor}
      />

      <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_--spacing(120)] @4xl:items-start">
        <div className="flex flex-col gap-6">
          <DetailCard icon={Storefront} tone="primary" title="Business and contact details" description="From the merchant's signup form.">
            <DetailList>
              <DetailRow icon={Storefront} label="Business name" value={application.businessName} />
              <DetailRow icon={User} label="Contact person" value={merchant.contact} />
              <DetailRow icon={Envelope} label="Email" value={application.email} />
              <DetailRow icon={Phone} label="Phone" value={application.phone || "—"} />
              <DetailRow icon={Globe} label="Country" value={merchant.country} />
              <DetailRow icon={CalendarBlank} label="Applied" value={application.appliedAt} />
            </DetailList>
          </DetailCard>

          <DetailCard icon={LinkIcon} tone="secondary" title="Storefront address" description="Chosen during branding setup.">
            <DetailList>
              <DetailRow icon={Globe} label="Subdomain" value={merchant.domain} />
              <DetailRow icon={LinkIcon} label="Custom domain" value={application.customDomain ?? "None yet"} />
            </DetailList>
          </DetailCard>

          <DetailCard icon={Palette} tone="warning" title="Branding" description="Logo and primary colour.">
            <div className="flex items-center gap-4">
              <MerchantLogo initials={merchant.initials} src={merchant.logo} color={application.brandColor} size="lg" />
              <span
                aria-hidden
                className="size-10 shrink-0 rounded-full bg-(--brand)"
                style={{ "--brand": application.brandColor } as React.CSSProperties}
              />
              <div className="flex min-w-0 flex-col">
                <span className="text-label-sm font-semibold text-text-strong">{application.brandColor.toUpperCase()}</span>
                <span className="text-caption-md text-text-soft">Primary colour · {whiteTextRating(application.brandColor)}</span>
              </div>
            </div>
          </DetailCard>
        </div>

        <Card tone="layer" className="items-center gap-5 p-5 @3xl:p-6">
          <CardHeading
            title="Storefront preview"
            description="How customers will see the merchant’s sign up page"
            className="w-full [&>p]:text-caption-md"
          />
          <StorefrontPreview
            name={merchant.name}
            initials={merchant.initials}
            logo={merchant.logo}
            brandColor={application.brandColor}
            host={application.customDomain ?? merchant.domain}
          />
        </Card>
      </div>
    </>
  );
}
