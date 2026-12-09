import type { CaseStudy } from "@/content/types";

type Props = { screens: NonNullable<CaseStudy["screens"]> };

// What shipped, as screenshots: AVIF with a WebP fallback, real dimensions so
// nothing shifts, and lazy loading, since the Spike section sits below the fold.
export function Screens({ screens }: Props) {
  return (
    <figure>
      <ul>
        {screens.items.map((s) => (
          <li key={s.src}>
            <picture>
              <source type="image/avif" srcSet={`${s.src}.avif`} />
              <img src={`${s.src}.webp`} width={s.width} height={s.height} alt={s.alt} loading="lazy" decoding="async" />
            </picture>
          </li>
        ))}
      </ul>
      <figcaption>{screens.caption}</figcaption>
    </figure>
  );
}
