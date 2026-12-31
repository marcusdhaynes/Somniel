import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, ShieldCheck, Sprout } from 'lucide-react';
import { TRUST_OVERVIEW as trust } from '../../data/trustOverview.mjs';
import './trust.css';

const pillarIcons = [Compass, ShieldCheck, Sprout];

// An original, abstract tree with three growth rings: an editorial motif,
// not a registered mark, official seal or asserted family crest.
const LegacyTree: React.FC = () => (
  <svg className="trust-emblem" viewBox="0 0 320 320" aria-hidden="true" focusable="false" fill="none">
    <defs>
      <linearGradient id="trust-tree-gold" x1="55" y1="20" x2="263" y2="304" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fbe2aa" /><stop offset=".55" stopColor="#e8c48c" /><stop offset="1" stopColor="#95734a" />
      </linearGradient>
      <radialGradient id="trust-tree-glow">
        <stop stopColor="#b6bc91" stopOpacity=".2" /><stop offset="1" stopColor="#b6bc91" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="160" cy="160" r="142" fill="url(#trust-tree-glow)" />
    <g stroke="#e8c48c" opacity=".24">
      <circle cx="160" cy="160" r="148" strokeDasharray="2 8" />
      <circle cx="160" cy="160" r="134" />
      <circle cx="160" cy="160" r="118" strokeDasharray="1 6" />
      <path d="M160 8v9m0 286v9M8 160h9m286 0h9" strokeWidth="1.5" />
    </g>
    <g stroke="url(#trust-tree-gold)" strokeLinecap="round" strokeLinejoin="round">
      <path strokeWidth="3.3" d="M160 239V62m0 77C144 112 121 107 91 107m69 32c16-27 39-32 69-32m-69 63c-25-25-52-27-91-26m91 26c25-25 52-27 91-26m-91 57c-25-20-53-18-78-17m78 17c25-20 53-18 78-17M160 238c-14-12-32-15-54-14m54 14c14-12 32-15 54-14" />
      <path strokeWidth="2.2" d="M160 109C149 89 136 80 119 74m41 35c11-20 24-29 41-35M120 112c-7-13-20-23-38-26m118 26c7-13 20-23 38-26M100 145c-10-8-24-13-42-13m162 13c10-8 24-13 42-13M133 161c-8-20-24-30-41-33m95 33c8-20 24-30 41-33M110 185c-11-11-24-14-42-14m142 14c11-11 24-14 42-14M134 222l-15-12m67 12 15-12M160 239l-27 17m27-17 27 17m-27-17v23" />
      <path strokeWidth="1.3" opacity=".6" d="M67 203c29 5 63 7 93 5 30 2 64 0 93-5M90 251c22 1 36 2 48 3m92-3c-22 1-36 2-48 3" />
    </g>
    <g fill="#f4d8a1">
      {[[160,55],[119,74],[201,74],[82,86],[238,86],[91,107],[229,107],[69,144],[251,144],[58,132],[262,132],[92,128],[228,128],[82,184],[238,184],[68,171],[252,171],[106,224],[214,224],[119,210],[201,210],[133,256],[187,256],[160,262]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.6" />
      ))}
    </g>
    <g stroke="#e8c48c" strokeWidth="1" opacity=".64">
      <path d="M160 24l3 6-3 6-3-6 3-6zm0 260l3 6-3 6-3-6 3-6zM24 160l6-3 6 3-6 3-6-3zm260 0 6-3 6 3-6 3-6-3z" />
    </g>
  </svg>
);

const Trust: React.FC = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = 'The Trust | Somniel';
    return () => { document.title = previous; };
  }, []);
  return (
    <div className="trust-page" data-testid="trust-page">
      <header className="trust-hero">
        <div className="trust-hero-copy">
          <p className="trust-eyebrow">{trust.eyebrow}</p>
          <h1>{trust.title}</h1>
          <p className="trust-headline">{trust.headline}</p>
          <p className="trust-intro">{trust.introduction}</p>
          <span className="trust-rule" aria-hidden="true"><i /></span>
        </div>
        <div className="trust-art">
          <LegacyTree />
          <span aria-hidden="true">Continuity &nbsp; · &nbsp; Legacy</span>
        </div>
      </header>

      <section className="trust-concept" aria-labelledby="trust-concept-title">
        <div>
          <p className="trust-section-label">The long view</p>
          <h2 id="trust-concept-title">{trust.conceptTitle}</h2>
        </div>
        <p>{trust.concept}</p>
      </section>

      <section className="trust-pillars" aria-labelledby="trust-values-title">
        <p className="trust-section-label">A guiding philosophy</p>
        <h2 id="trust-values-title">{trust.valuesTitle}</h2>
        <div className="trust-pillar-grid">
          {trust.values.map((value, index) => {
            const Icon = pillarIcons[index];
            return (
              <article className="trust-pillar" key={value.title}>
                <div className="trust-pillar-top">
                  <span className="trust-icon"><Icon size={22} strokeWidth={1.4} aria-hidden="true" /></span>
                  <span className="trust-pillar-index" aria-hidden="true">0{index + 1}</span>
                </div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <div className="trust-closing">
        <span className="trust-closing-star" aria-hidden="true">✦</span>
        <p>{trust.closing}</p>
        <Link className="trust-link" to="/founders">Explore Somniel leadership <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
      <aside className="trust-notice" aria-label="About this overview">{trust.notice}</aside>
    </div>
  );
};

export default Trust;
