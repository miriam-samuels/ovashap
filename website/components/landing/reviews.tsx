import { AppleLogo, GooglePlayLogo, Star } from "@phosphor-icons/react/ssr";
import { SECTIONS } from "@/constants/routes";
import { reviews } from "@/content/landing";
import { cn } from "@/lib/cn";
import { Container } from "@/components/layout/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SectionTitle } from "@/components/ui/section-heading";
import { Tag } from "@/components/ui/tag";

const avatarTones = {
  rose: "bg-rose-mute text-rose",
  secondary: "bg-secondary-mute text-secondary-text",
  primary: "bg-primary-soft text-primary-deep",
  amber: "bg-amber-mute text-amber",
  azure: "bg-azure-mute text-azure",
  neutral: "bg-bg-subtle text-text-muted",
} as const;

const roleTags = { customer: "secondary", merchant: "primary" } as const;

const storeIcons = {
  appStore: { icon: AppleLogo, weight: "fill" },
  playStore: { icon: GooglePlayLogo, weight: "fill" },
} as const;

export function Reviews() {
  return (
    <section id={SECTIONS.reviews} className="bg-bg-surface py-18 md:py-30">
      <Container className="flex flex-col gap-10 md:gap-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col items-start gap-4.5">
            <Eyebrow>{reviews.eyebrow}</Eyebrow>
            <SectionTitle className="max-w-165 text-text-strong">{reviews.title}</SectionTitle>
          </div>
          <dl className="flex shrink-0 items-center gap-5 self-start rounded-2xl border border-stroke-soft bg-bg-default px-6 py-4.5 md:self-auto">
            {reviews.ratings.map((rating) => {
              const { icon: Glyph, weight } = storeIcons[rating.store];
              return (
                <div key={rating.label} className="flex items-center gap-2.5">
                  <Glyph aria-hidden weight={weight} className="size-6.5 text-text-strong" />
                  <div className="flex flex-col-reverse">
                    <dt className="text-caption-md text-text-soft">{rating.label}</dt>
                    <dd className="text-title-xl font-bold text-text-strong">{rating.score}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {reviews.columns.map((column, index) => (
            <ul key={index} className={cn("flex flex-col gap-4 md:gap-6", index === 2 && "md:col-span-2 md:grid md:grid-cols-2 lg:col-span-1 lg:flex")}>
              {column.map((review) => (
                <li key={review.name}>
                  <figure className="flex h-full flex-col gap-5 rounded-3xl border border-stroke-soft bg-bg-default p-7">
                    <span role="img" aria-label={reviews.starsLabel} className="flex gap-0.75 text-star">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star key={star} aria-hidden weight="fill" className="size-4.5" />
                      ))}
                    </span>
                    <blockquote className="text-quote text-text-body">“{review.quote}”</blockquote>
                    <figcaption className="mt-auto flex items-center gap-3">
                      <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full text-label-sm font-bold", avatarTones[review.tone])}>
                        {review.initials}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-label-md font-semibold text-text-strong">{review.name}</span>
                        <span className="truncate text-label-xs text-text-soft">{review.detail}</span>
                      </span>
                      <Tag tone={roleTags[review.role]}>{reviews.roles[review.role]}</Tag>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Container>
    </section>
  );
}
