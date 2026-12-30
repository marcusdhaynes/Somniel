import React from 'react';
import { useCMS } from '../../context/CMSContext';

// somniel.com/games/ (and games.somniel.com via the Caddy proxy): the
// Video Games section from Projects as its own page. Wishless has no
// public web build yet, so it links to its /wishless/ detail page;
// classified initiatives (Project X) are listed without a link.
const Games: React.FC = () => {
  const { content } = useCMS();
  const base = import.meta.env.BASE_URL;
  const wishlessArt = `${base}thumbnails/wishless-original-06673c18.webp`;

  return (
    <div className="relative overflow-hidden">
      <section aria-labelledby="games-heading" className="relative mx-auto max-w-7xl px-6 pb-12 pt-8 lg:px-12">
        <div className="mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">Video Games</p>
          <h1 id="games-heading" className="mt-2 font-serif text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Games
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted">
            Video games built by Somniel.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <article className="overflow-hidden rounded-2xl border border-border bg-surface/70 shadow-sm">
            <a href={`${base}wishless/`} aria-label="Open Wishless" className="block">
              <img src={wishlessArt} alt="Wishless original fantasy artwork" className="aspect-[1536/1104] w-full object-contain" />
            </a>
            <div className="p-4">
              <h2 className="font-serif text-lg font-semibold text-fg">
                <a href={`${base}wishless/`} className="hover:text-accent">Wishless</a>
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">A fantasy adventure video game.</p>
            </div>
          </article>
          {(content?.projects ?? []).map((project) => (
            <article key={project.id} className="overflow-hidden rounded-2xl border border-border bg-surface/70 shadow-sm">
              <div className="p-4">
                <h2 className="font-serif text-lg font-semibold text-fg">{project.name}</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">{project.description}</p>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">{project.status}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Games;
