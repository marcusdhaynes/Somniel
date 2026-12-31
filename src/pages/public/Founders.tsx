import React from 'react';
import { motion } from 'framer-motion';
import { useCMS } from '../../context/CMSContext';
import { Linkedin, Twitter, Mail } from 'lucide-react';

const Founders: React.FC = () => {
  const { content } = useCMS();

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
              The Visionaries
            </span>
            <h1 className="public-section-heading font-serif font-bold tracking-[-0.04em] text-fg mx-auto uppercase">
              Meet the <span className="text-accent italic font-light lowercase font-serif">Founders</span>
            </h1>
            <motion.p 
              initial={false}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 0.2 }}
              className="public-section-intro text-muted max-w-2xl mx-auto font-light tracking-tight"
            >
              Visionary leaders committed to building the future of enterprise architecture.
            </motion.p>
          </motion.div>
        </div>
      </header>

      <div className="py-1 px-6 lg:px-12 max-w-[1600px] mx-auto relative z-10">
        <div className="public-section-grid">
          {content.founders.map((founder, i) => (
            <motion.div
              key={founder.id}
              style={{ height: 112, minHeight: 112, maxHeight: 112 }}
              initial={false}
              animate={{ opacity: 1, y: 0 }}

              transition={{ delay: Math.min(i * 0.02, 0.1), duration: 0.2, ease: 'easeOut' }}
              className="public-section-card group relative overflow-hidden rounded-2xl bg-surface/20 border border-white/5 hover:border-accent/40 transition-colors p-2 backdrop-blur-2xl shadow-2xl shadow-black/20"
            >
              <div className="flex min-h-0 items-start gap-2">
                <div className="w-10 h-12 rounded-lg bg-bg overflow-hidden border border-white/10 group-hover:border-accent/30 transition-all duration-700 shrink-0 relative shadow-2xl group-hover:shadow-accent/10">
                  {founder.photo ? (
                    <img width={200} height={200} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async" src={founder.photo} alt={founder.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 transform group-hover:scale-110" />
                  ) : (
                    <span aria-hidden="true" className="flex h-full w-full items-center justify-center text-xs font-serif font-bold text-accent">{founder.name.trim().split(/\s+/).filter(Boolean).filter((_, index, parts) => index === 0 || index === parts.length - 1).map(part => part[0]).join('')}</span>
                  )}
                </div>
                
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="mb-0.5">
                    <h3 title={founder.name} className="line-clamp-2 break-words text-sm sm:text-base font-serif font-bold text-fg tracking-tight group-hover:text-accent transition-colors italic leading-tight">{founder.name}</h3>
                    <p className="text-accent font-bold uppercase text-[8px] tracking-[0.2em] mt-0.5 opacity-80">
                      {founder.role === 'Chief Executive Officer (Independent Contractor)' ? (
                        <><span className="block text-[9px] tracking-[0.13em]">Chief Executive Officer</span><span className="block text-[9px] text-muted normal-case tracking-normal font-medium mt-0.5"> (Independent Contractor)</span></>
                      ) : founder.role}
                    </p>
                  </div>
                  
                  <p className="text-muted text-[10px] leading-4 mb-0.5 font-light opacity-60 group-hover:opacity-100 transition-opacity duration-500 line-clamp-2">
                    {founder.bio}
                  </p>
                  
                  {founder.name !== 'Amal Esmail' && <div className="mt-0 flex justify-end space-x-2.5">
                    <a href="#" className="text-muted hover:text-accent transition-all transform hover:scale-110"><Linkedin className="w-4 h-4" /></a>
                    <a href="#" className="text-muted hover:text-accent transition-all transform hover:scale-110"><Twitter className="w-4 h-4" /></a>
                    <a href="#" className="text-muted hover:text-accent transition-all transform hover:scale-110"><Mail className="w-4 h-4" /></a>
                  </div>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Founders;
