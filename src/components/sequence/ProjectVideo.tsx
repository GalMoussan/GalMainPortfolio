'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A project's short muted clip, in place of a live link. Nothing loads until it's on screen; it plays
 * while at least half visible. With reduced motion it waits on its poster with controls instead.
 */
export function ProjectVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [controls, setControls] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setControls(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A browser that refuses autoplay leaves the poster up; nothing else to do.
        if (entry.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.5 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      controls={controls}
      aria-label={label}
      className="mb-3 block aspect-video w-full rounded-[10px] border border-white/10 bg-[var(--navy)] object-cover"
    />
  );
}
