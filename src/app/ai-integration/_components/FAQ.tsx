'use client';

import { useState } from 'react';
import { track } from '@vercel/analytics';
import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LiveStatus } from './LiveStatus';
import { baseFaqs } from '../_content/faqs';
import { ui } from '../_content/ui';
import { useLocale } from '../_lib/locale';
import type { FAQEntry } from '../_lib/verticals/types';

/** Questions as an accordion, one answer open at a time; a vertical's own questions follow the base set. */
export function FAQ({ additionalFaqs = [] }: { additionalFaqs?: FAQEntry[] }) {
  const locale = useLocale();
  const t = ui[locale].faq;
  const faqs = [...baseFaqs[locale], ...additionalFaqs];
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <FilmCard id="faq" labelledBy="faq-heading">
      <LiveStatus />
      <SectionHeading id="faq-heading" subtitle={t.subtitle} scribble>
        {t.title}
      </SectionHeading>
      <ul className="m-0 list-none p-0">
        {faqs.map((faq, i) => {
          const open = openIndex === i;
          return (
            <li key={faq.question} className="border-t border-white/10">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-answer-${i}`}
                onClick={() => {
                  setOpenIndex(open ? null : i);
                  if (!open) track('faq_open', { question: faq.question });
                }}
                className="flex min-h-[44px] w-full items-baseline justify-between gap-4 py-3 text-start text-[14.5px] leading-[1.45] text-[var(--linen)] transition-colors duration-200 hover:text-[var(--amber)]"
              >
                {faq.question}
                <span aria-hidden="true" className="shrink-0 text-[var(--amber)]">
                  {open ? '−' : '+'}
                </span>
              </button>
              <p id={`faq-answer-${i}`} hidden={!open} className="m-0 pb-4 text-[13.5px] leading-[1.6] text-[var(--linen-dim)]">
                {faq.answer}
              </p>
            </li>
          );
        })}
      </ul>
    </FilmCard>
  );
}
