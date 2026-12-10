import { Film } from '@/components/sequence/Film';
import { HeroBlock } from '@/components/sequence/HeroBlock';
import { ChapterTitle } from '@/components/sequence/ChapterTitle';
import { AboutCard } from '@/components/sequence/AboutCard';
import { ExperienceCard } from '@/components/sequence/ExperienceCard';
import { ProjectListCard } from '@/components/sequence/ProjectListCard';
import { StackCard } from '@/components/sequence/StackCard';
import { ContactBlock } from '@/components/sequence/ContactBlock';
import { Footer } from '@/components/layout/Footer';
import { featuredProjects } from '@/data/featured-projects';
import { otherProjects } from '@/data/other-projects';
import { RISE_START } from '@/lib/sequenceConfig';

/**
 * The home page is one film in five chapters. The page scrolls natively over the pinned film;
 * each chapter's shot plays across that chapter's content, cutting at its title.
 */
export default function Home() {
  return (
    <>
      <main>
        <Film>
          <HeroBlock />
          <div className="film-gap" />

          <ChapterTitle shot="sitting" />
          <AboutCard />
          <div className="film-gap" />
          <ExperienceCard />
          <div className="film-gap" />

          <ChapterTitle shot="zoom" />
          <ProjectListCard id="projects" title="Work" subtitle="Some Things I've Built" projects={featuredProjects} />
          <div className="film-gap" />

          <ChapterTitle shot="explode" />
          <StackCard />
          <div className="film-gap" />

          <ChapterTitle shot="fire" />
          <ProjectListCard
            id="other-projects"
            title="Other Noteworthy Projects"
            projects={otherProjects}
            headerAction={
              <a href="/archive" className="btn-chip -mt-1 mb-3 !px-3.5 !py-1.5 !text-[12px]">
                view the archive
              </a>
            }
          />
          {/* The phoenix rises once the card above has scrolled off, with nothing over it. */}
          <div data-film-t={RISE_START} aria-hidden="true" className="film-rise" />
          <ContactBlock />
        </Film>
      </main>
      <div className="bg-[#242633]">
        <Footer />
      </div>
    </>
  );
}
