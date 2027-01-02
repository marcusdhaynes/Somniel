import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TRUST_OVERVIEW as trust } from '../../data/trustOverview.mjs';
import { useTheme } from '../../context/ThemeContext';
import { PORTFOLIO_ICONS, portfolioLink, portfolioImage, portfolioDesignColor } from '../../data/trustPortfolioIcons.mjs';
import './trust.css';
import './subsidiaries.css';

// The nine subsidiaries and their apps are the same portfolio structure shown
// on the Trust page, sourced from the same data so the two pages cannot drift.
const PortfolioGroup: React.FC<{ group: {name:string; apps:string[]}; index:number }> = ({group,index}) => {
  const {iconStyle}=useTheme();
  const navigate=useNavigate();
  const [selected,setSelected] = useState<string|null>(null);
  const [hovered,setHovered] = useState<string|null>(null);
  const [focused,setFocused] = useState<string|null>(null);
  const label = hovered || focused || selected;
  return <article className="trust-portfolio-card division-card">
    <div className="trust-portfolio-card-heading"><span className="trust-portfolio-index" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><div className="division-heading"><h4>{group.name}</h4><span>{group.apps.length} {group.apps.length===1?'Initiative':'Initiatives'}</span></div></div>
    <ul aria-label={group.name+' Apps'} className="trust-portfolio-icon-grid">
      {group.apps.map(name => {
        const icon=PORTFOLIO_ICONS[name], href=portfolioLink(icon,import.meta.env.BASE_URL);
        return <li key={name} className="trust-portfolio-icon-cell">
          <button type="button" className="trust-portfolio-icon-button" data-app={name} data-kind={icon.kind} data-color={portfolioDesignColor(icon,iconStyle)} data-design={iconStyle} data-href={href} aria-pressed={selected===name}
            aria-label={name+(selected===name?' · Activate again to open':' · Select to reveal name, then activate again to open')}
            onMouseEnter={()=>setHovered(name)} onMouseLeave={()=>setHovered(null)} onFocus={()=>setFocused(name)} onBlur={()=>setFocused(null)}
            onKeyDown={event=>{if(event.key==='Escape')setSelected(null);}}
            onClick={()=>{ if(selected===name){if(icon.route==='scholarship')navigate('/scholarship/');else window.location.assign(href);}else setSelected(name); }}>
            <img src={portfolioImage(icon,iconStyle)} alt="" width={64} height={64} />
          </button>
        </li>;
      })}
    </ul>
    <div className="trust-portfolio-icon-label" aria-live="polite" aria-atomic="true" data-visible={!!label} style={label ? {backgroundColor:portfolioDesignColor(PORTFOLIO_ICONS[label],iconStyle)} : undefined}>{label || ' '}</div>
  </article>;
};

const Subsidiaries: React.FC = () => {
  const portfolio = trust.cashflowChart.portfolio;
  return (
    <div className="relative overflow-hidden subsidiaries-page">
      <header className="public-section-hero relative flex items-center justify-center overflow-hidden">
        <div className="absolute -top-8 inset-x-0 bottom-0 z-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-accent/5 via-transparent to-bg" />
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px]" />
        </div>

        <div className="public-section-hero-content mx-auto text-center relative z-10">
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <span className="public-section-eyebrow inline-block px-3 py-1 text-[7px] font-bold tracking-[0.4em] uppercase bg-accent/10 text-accent border border-accent/20 rounded-full backdrop-blur-md shadow-xl shadow-accent/10">
              Our Ecosystem
            </span>
            <h1 className="public-section-heading font-serif font-bold tracking-[-0.04em] text-fg mx-auto uppercase">
              Subsidiary <span className="text-accent italic font-light lowercase font-serif">Businesses</span>
            </h1>
            <motion.p
              initial={false}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 0.2 }}
              className="public-section-intro text-muted max-w-2xl mx-auto font-light tracking-tight"
            >
              {portfolio.intro}
            </motion.p>
          </motion.div>
        </div>
      </header>

      <div className="trust-page subsidiaries-content relative z-10">
        <section className="trust-portfolio" aria-labelledby="subsidiaries-portfolio-title">
          <header className="trust-portfolio-heading division-intro"><div><p className="division-kicker">The Somniel Ecosystem</p><h3 id="subsidiaries-portfolio-title">{portfolio.title}</h3><p>Select an emblem to reveal its name, then select it again to open the dedicated page.</p></div><div className="division-metrics"><span><strong>09</strong> Divisions</span><span><strong>26</strong> Initiatives</span></div></header>
          <div className="trust-portfolio-grid">
            {portfolio.groups.map((group,index)=><PortfolioGroup key={group.name} group={group} index={index} />)}
          </div>
          <p className="trust-portfolio-note">{portfolio.note}</p>
        </section>
      </div>
    </div>
  );
};

export default Subsidiaries;
