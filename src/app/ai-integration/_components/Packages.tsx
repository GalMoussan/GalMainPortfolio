import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Locale } from '@/lib/site';
import { packageCopy, packages } from '../_content/packages';
import { tools } from '../_content/tools';
import { ui } from '../_content/ui';
import type { VerticalConfig } from '../_lib/verticals/types';
import { CtaButton } from './CtaButton';
import { LiveStatus } from './LiveStatus';
import { PickMatch } from './PickMatch';

/**
 * The three fixed-price packages, each with its price (before VAT), who it's for and what's in it,
 * then what running the system costs afterwards. English leads with dollars and gives shekels below;
 * Hebrew, for Israeli buyers, shows shekels only.
 */
export function Packages({ config, locale }: { config: VerticalConfig; locale: Locale }) {
  const t = ui[locale].packages;
  const shekelsOnly = locale === 'he';
  return (
    <FilmCard id="packages" labelledBy="packages-heading" side="left">
      <LiveStatus />
      <SectionHeading id="packages-heading" subtitle={t.subtitle} scribble>
        {t.title}
      </SectionHeading>
      <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">{t.lead}</p>

      <ol className="m-0 mt-5 list-none p-0">
        {packages.map((pkg) => {
          const copy = packageCopy[locale][pkg.id];
          const shekels = `₪${pkg.priceILS.toLocaleString('en-US')}`;
          return (
            <li key={pkg.id} className="reveal border-t border-white/10 py-5">
              <PickMatch pain={pkg.fixes}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    {pkg.popular && <p className="eyebrow m-0 mb-1.5">{t.popular}</p>}
                    <h3 className="display m-0 text-[20px] leading-[1.15]">{copy.name}</h3>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className="display m-0 text-[22px] leading-none">
                      {pkg.from && <span className="text-[13px] italic text-[var(--linen-dim)]">{t.from}</span>}
                      {shekelsOnly ? shekels : `$${pkg.priceUSD.toLocaleString('en-US')}`}
                    </p>
                    <p className="m-0 mt-1.5 text-[12px] text-[var(--linen-faint)]">
                      {shekelsOnly ? t.vat : `${shekels} ${t.vat}`}
                    </p>
                  </div>
                </div>
                <p className="display m-0 mt-2 text-[15px] italic text-[var(--linen-dim)]">{copy.whoFor}</p>
                <p className="m-0 mt-2 text-[13px] leading-[1.55] text-[var(--linen-faint)]">
                  <span className="text-[var(--amber)]">{t.example}</span>
                  {config.serviceExamples[pkg.id]}
                </p>
                <ul className="m-0 mt-3 list-none p-0">
                  {copy.features.map((feature) => (
                    <li
                      key={feature}
                      className="relative mb-1 ps-6 text-[13.5px] leading-[1.55] text-[var(--linen-dim)] before:absolute before:start-0 before:text-[var(--amber)] before:content-['—']"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>
              </PickMatch>
            </li>
          );
        })}
      </ol>

      <div className="border-t border-white/10 pt-5">
        <p className="eyebrow m-0">{t.runningCosts}</p>
        <ul className="m-0 mt-2 list-none p-0 text-[13px] leading-[1.6] text-[var(--linen-dim)]">
          <li>{t.hosting}</li>
          <li>{t.aiUsage}</li>
        </ul>
        <p className="m-0 mt-2 text-[12.5px] leading-[1.6] text-[var(--linen-faint)]">
          {t.note} {t.worksWith} {config.tools.map((slug) => tools[slug].name).join(' · ')}.
        </p>
        <CtaButton source="packages" className="btn-link mt-5">
          {t.cta}
        </CtaButton>
      </div>
    </FilmCard>
  );
}
