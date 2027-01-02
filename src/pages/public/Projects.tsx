import { Link } from 'react-router-dom';
import React from 'react';
import { motion } from 'framer-motion';
import { useCMS } from '../../context/CMSContext';
import { Zap, ArrowRight, Sparkles } from 'lucide-react';
import GitHubAppGallery from '../../components/projects/GitHubAppGallery';
import { useTheme } from '../../context/ThemeContext';
import { PORTFOLIO_ICONS, portfolioImage } from '../../data/trustPortfolioIcons.mjs';
import CryptoSection from '../../components/projects/CryptoSection';

const Projects: React.FC = () => {
  const { content } = useCMS();
  const {iconStyle}=useTheme();

  if (!content) return null;

  return (
    <div className="relative overflow-hidden">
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
              Innovation Lab
            </span>
            <h1 className="public-section-heading font-serif font-bold tracking-[-0.04em] text-fg mx-auto uppercase">
              Future <span className="text-accent italic font-light lowercase font-serif">Initiatives</span>
            </h1>
            <motion.p 
              initial={false}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 0.2 }}
              className="public-section-intro text-muted max-w-2xl mx-auto font-light tracking-tight"
            >
              Experimental ventures and emerging technologies architected to redefine the boundaries of modern enterprise.
            </motion.p>
          </motion.div>
        </div>
      </header>

      <GitHubAppGallery />

      <CryptoSection />
      <section className="mx-auto max-w-7xl px-6 py-4 lg:px-12" aria-label="Somniel Humanitarian">
        <h2 className="font-serif text-xl font-semibold text-fg mb-2">Humanitarian Initiatives</h2>
        <Link to="/scholarship/" className="flex gap-4 items-center rounded-2xl border border-accent/30 bg-white/[0.02] hover:border-accent p-4 text-fg">
          <img src={portfolioImage(PORTFOLIO_ICONS['Scholarship'],iconStyle)} alt="" width={72} height={72} />
          <div className="min-w-0"><h3 className="font-serif font-bold text-lg">Scholarship</h3><p className="text-sm text-muted">Proposed educational support program · Applications Not Yet Open</p><span className="text-accent text-sm font-semibold">Explore Program →</span></div>
        </Link>
      </section>

      <div className="mx-auto max-w-7xl px-6 pt-1 lg:px-12"><h2 className="font-serif text-xl font-semibold text-fg">Additional Initiatives</h2></div>

      <div className="py-1 px-6 lg:px-12 max-w-[1600px] mx-auto relative z-10">
        <div className="public-section-grid">
          {content.projects.map((project, i) => (
            <motion.div
              key={project.id}
              style={{ height: 112, minHeight: 112, maxHeight: 112 }}
              initial={false}
              animate={{ opacity: 1, y: 0 }}

              transition={{ delay: Math.min(i * 0.02, 0.1), duration: 0.2, ease: 'easeOut' }}
              className="public-section-card group relative flex flex-col"
            >
              <div className="relative h-full overflow-hidden rounded-2xl bg-white/[0.02] border border-white/5 hover:border-accent/40 transition-[border-color,box-shadow] duration-200 p-2 backdrop-blur-2xl group-hover:shadow-2xl group-hover:shadow-accent/5">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-accent/5 blur-[60px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <div className="flex items-start gap-2 relative z-10 min-h-0">
                  <div className="p-2 rounded-lg bg-white/5 text-accent group-hover:bg-accent group-hover:text-bg transition-all duration-700 shadow-sm group-hover:shadow-2xl group-hover:shadow-accent/30 shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex justify-between items-start mb-0.5">
                      <h3 title={project.name} className="line-clamp-2 break-words text-sm sm:text-base font-serif font-bold text-fg tracking-tight group-hover:text-accent transition-colors duration-200 italic leading-tight">
                        {project.name}
                      </h3>
                      <span className="px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.2em] bg-white/5 text-accent border border-white/10 rounded-full">
                        {project.status}
                      </span>
                    </div>
                    
                    <p className="text-muted/60 text-[10px] leading-4 mb-0.5 font-medium line-clamp-2">
                      {project.description}
                    </p>
                    
                    <div className="mt-0 flex justify-end">
                      <button className="public-section-action text-fg font-bold hover:text-accent transition-colors duration-200 text-[8px] uppercase tracking-[0.2em] group/btn">
                        <span className="relative">
                          Explore Project
                          <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-accent transition-all duration-500 group-hover/btn:w-full" />
                        </span>
                        <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform duration-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
