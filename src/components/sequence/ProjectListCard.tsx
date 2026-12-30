import Image from 'next/image';
import { IconExternalLink, IconGitHub } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FilmCard } from './FilmCard';
import { ProjectVideo } from './ProjectVideo';

export interface ListedProject {
  title: string;
  description: string;
  tech: string[];
  github?: string;
  external?: string;
  image?: string;
  /** Page on this site where the project can be played. */
  play?: string;
  /** Short muted clip shown instead of the thumbnail. */
  video?: { src: string; poster: string };
}

interface ProjectListCardProps {
  id: string;
  title: string;
  subtitle?: string;
  projects: readonly ListedProject[];
  /** Rendered under the heading, e.g. a link to the archive. */
  headerAction?: React.ReactNode;
}

/** Numbered project list in a film card, every project open: the page scroll reads through it. */
export function ProjectListCard({ id, title, subtitle, projects, headerAction }: ProjectListCardProps) {
  const headingId = `${id}-heading`;
  return (
    <FilmCard id={id} labelledBy={headingId}>
      <SectionHeading id={headingId} subtitle={subtitle}>
        {title}
      </SectionHeading>
      {headerAction}
      <ol className="m-0 list-none p-0">
        {projects.map((project, i) => (
          <li key={project.title} className="border-t border-[rgba(243,236,225,0.1)] py-4 first:border-t-0 first:pt-1">
            <h3 className="m-0 flex items-baseline gap-3">
              <span className="display w-6 text-[15px] italic text-[var(--amber)]">{String(i + 1).padStart(2, '0')}</span>
              <span className="display text-[20px] leading-tight text-[var(--linen)]">{project.title}</span>
            </h3>
            <div className="mt-2">
              {project.video ? (
                <ProjectVideo src={project.video.src} poster={project.video.poster} label={`${project.title} gameplay`} />
              ) : (
                project.image && (
                  <Image
                    src={project.image}
                    alt=""
                    width={112}
                    height={70}
                    sizes="112px"
                    className="float-left mb-2 mr-4 hidden h-[70px] w-[112px] rounded-[10px] border border-white/10 bg-[var(--navy)] object-cover sm:block"
                  />
                )
              )}
              <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">{project.description}</p>
              <ul className="clear-both m-0 mt-3 flex list-none flex-wrap gap-x-3 gap-y-1 p-0 text-[12px] text-[rgba(94,231,255,0.78)]">
                {project.tech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              {(project.github || project.external || project.play) && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${project.title} on GitHub`}
                      className="text-[var(--linen-dim)] transition-colors hover:text-[var(--amber)]"
                    >
                      <IconGitHub size={18} />
                    </a>
                  )}
                  {project.external && (
                    <a
                      href={project.external}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${project.title} live site`}
                      className="text-[var(--linen-dim)] transition-colors hover:text-[var(--amber)]"
                    >
                      <IconExternalLink size={18} />
                    </a>
                  )}
                  {project.play && (
                    // Plain <a>: /drop-merge is a static game export, not a Next.js route.
                    <a href={project.play} className="btn-chip !px-3.5 !py-1.5 !text-[12px]">
                      Play →
                    </a>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </FilmCard>
  );
}
