import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { PORTFOLIO_ICONS, portfolioImage } from '../../data/trustPortfolioIcons.mjs';
export const IconAppearanceSettings: React.FC=()=>{const {iconStyle,setIconStyle}=useTheme();return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface/70 p-4 sm:p-6" data-testid="icon-appearance">
        <h2 className="flex items-center gap-2 text-base font-semibold text-fg"><LayoutGrid className="h-4 w-4 text-accent" /> App Icon Design</h2>
        <p className="text-xs text-muted">Change only the Somniel website's product icons. Screenshots, downloads and installed apps remain unchanged. Your choice stays on this device.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {(['somniel','stitched'] as const).map(style=><button key={style} type="button" data-icon-style={style} aria-pressed={iconStyle===style} onClick={()=>setIconStyle(style)} className={`rounded-xl border p-3 text-left ${iconStyle===style?'border-accent bg-accent/10':'border-border bg-bg/40'}`}>
            <span className="flex flex-wrap justify-center gap-2 mb-2">{['Minternet','MeTABolic','SOMN COIN','Wishless'].map(name=><img key={name} alt="" width={46} height={46} src={portfolioImage(PORTFOLIO_ICONS[name],style)} />)}</span>
            <span className="block text-sm font-semibold text-fg">{style==='somniel'?'Somniel Enamel · Default':'Stitched Collection'}</span>
            <span className="block mt-1 text-xs text-muted">{style==='somniel'?'Charcoal, warm gold and muted personal accents.':'Original tactile fabric, coins and retro TVs.'}</span>
            {iconStyle===style&&<span className="block mt-2 text-xs text-accent">Selected</span>}
          </button>)}
        </div>
      </div>


);};
