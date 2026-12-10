'use client';

import { useState } from 'react';
import { jobs } from '@/data/jobs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FilmCard } from './FilmCard';

/**
 * Experience, later in the `sitting` shot. All job panels share one grid cell, so the card is as
 * tall as the longest one whichever tab is open: switching tabs never moves the page (or the film).
 */
export function ExperienceCard() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <FilmCard id="jobs" labelledBy="jobs-heading">
      <SectionHeading id="jobs-heading" subtitle="Where I've Worked">
        Experience
      </SectionHeading>
      <div
        role="tablist"
        aria-label="Job tabs"
        // Right-edge fade signals that the tab row scrolls (the later companies sit off to the right).
        className="-mx-1 flex overflow-x-auto border-b border-white/10 [mask-image:linear-gradient(to_right,#000_85%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {jobs.map((job, i) => (
          <button
            key={job.company}
            type="button"
            role="tab"
            aria-selected={activeTab === i}
            aria-controls={`job-panel-${i}`}
            id={`job-tab-${i}`}
            onClick={() => setActiveTab(i)}
            className={`-mb-px min-h-[40px] whitespace-nowrap border-b-2 px-3 font-sans text-[13px] transition-colors duration-200 ease-custom ${
              activeTab === i
                ? 'border-[var(--amber)] text-[var(--linen)]'
                : 'border-transparent text-[var(--linen-faint)] hover:text-[var(--linen)]'
            }`}
          >
            {job.company}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)]">
        {jobs.map((job, i) => (
          <div
            key={job.company}
            id={`job-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`job-tab-${i}`}
            className={`pt-5 [grid-area:1/1] ${activeTab === i ? '' : 'invisible'}`}
          >
            <h3 className="display m-0 text-[22px] leading-[1.15]">{job.title}</h3>
            <p className="mb-4 mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--linen-faint)]">
              {job.url ? (
                <a href={job.url} className="text-[var(--amber)] hover:text-[var(--amber)]" target="_blank" rel="noreferrer">
                  {job.company}
                </a>
              ) : (
                <span className="text-[var(--amber)]">{job.company}</span>
              )}
              <span aria-hidden="true"> · </span>
              {job.range}
            </p>
            <ul className="m-0 list-none p-0">
              {job.duties.map((duty) => (
                <li
                  key={duty}
                  className="relative mb-2 pl-6 text-[14px] leading-[1.6] text-[var(--linen-dim)] before:absolute before:left-0 before:text-[var(--amber)] before:content-['—']"
                >
                  {duty}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </FilmCard>
  );
}
