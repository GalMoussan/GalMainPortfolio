import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { packages } from '../_content/packages';
import { tools } from '../_content/tools';
import type { VerticalConfig } from '../_lib/verticals/types';
import { CtaButton } from './CtaButton';
import { LiveStatus } from './LiveStatus';
import { PickMatch } from './PickMatch';

/** The three fixed-price packages, each with its price in dollars and shekels, who it's for and what's in it. */
export function Packages({ config }: { config: VerticalConfig }) {
  return (
    <FilmCard id="packages" labelledBy="packages-heading" side="left">
      <LiveStatus />
      <SectionHeading id="packages-heading" subtitle="Packages & pricing" scribble>
        Three ways to hire a robot army
      </SectionHeading>
      <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">Three fixed prices. Pay once, own it forever.</p>

      <ol className="m-0 mt-5 list-none p-0">
        {packages.map((pkg) => (
          <li key={pkg.name} className="reveal border-t border-white/10 py-5">
            <PickMatch pain={pkg.fixes}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  {pkg.popular && <p className="eyebrow m-0 mb-1.5">Most popular</p>}
                  <h3 className="display m-0 text-[20px] leading-[1.15]">{pkg.name}</h3>
                </div>
                <div className="shrink-0 text-right">
                  <p className="display m-0 text-[22px] leading-none">
                    {pkg.from && <span className="text-[13px] italic text-[var(--linen-dim)]">from </span>}$
                    {pkg.priceUSD.toLocaleString('en-US')}
                  </p>
                  <p className="m-0 mt-1.5 text-[12px] text-[var(--linen-faint)]">₪{pkg.priceILS.toLocaleString('en-US')} ILS</p>
                </div>
              </div>
              <p className="display m-0 mt-2 text-[15px] italic text-[var(--linen-dim)]">{pkg.whoFor}</p>
              <p className="m-0 mt-2 text-[13px] leading-[1.55] text-[var(--linen-faint)]">
                <span className="text-[var(--amber)]">Example: </span>
                {config.serviceExamples[pkg.example]}
              </p>
              <ul className="m-0 mt-3 list-none p-0">
                {pkg.features.map((feature) => (
                  <li
                    key={feature}
                    className="relative mb-1 pl-6 text-[13.5px] leading-[1.55] text-[var(--linen-dim)] before:absolute before:left-0 before:text-[var(--amber)] before:content-['—']"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </PickMatch>
          </li>
        ))}
      </ol>

      <div className="border-t border-white/10 pt-5">
        <p className="m-0 text-[12.5px] leading-[1.6] text-[var(--linen-faint)]">
          Hosting runs $30–200/month (₪100–700), paid to your cloud provider, not to me. Works with{' '}
          {config.tools.map((slug) => tools[slug].name).join(' · ')}.
        </p>
        <CtaButton source="packages" className="btn-link mt-5">
          Which one fits? Ask me →
        </CtaButton>
      </div>
    </FilmCard>
  );
}
