import React,{useEffect,useMemo,useRef,useState} from 'react';
import { useTheme } from '../../context/ThemeContext';
import { PORTFOLIO_ICONS,portfolioImage } from '../../data/trustPortfolioIcons.mjs';
import { scholarshipPage } from '../../../scripts/scholarship-page.mjs';

// The real document remains an isolated, no-network application surface.
// The outer route is the regular Somniel PublicLayout and main Navbar.
const Scholarship:React.FC=()=>{
 const {iconStyle}=useTheme(),ref=useRef<HTMLIFrameElement>(null),[height,setHeight]=useState(600);
 const content=useMemo(()=>scholarshipPage(import.meta.env.BASE_URL,portfolioImage(PORTFOLIO_ICONS['Scholarship'],iconStyle),portfolioImage(PORTFOLIO_ICONS['Scholarship'],'stitched'),true),[iconStyle]);
 useEffect(()=>{const previous=document.title;document.title='Scholarship | Somniel';return()=>{document.title=previous;};},[]);
 useEffect(()=>{const onMessage=(event:MessageEvent)=>{
   if(event.source!==ref.current?.contentWindow||event.data?.type!=='somniel-scholarship-height')return;
   const value=Number(event.data.height);if(Number.isFinite(value)&&value>=100&&value<=100000)setHeight(Math.ceil(value));
 };window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage);},[]);
 return <div className="scholarship-route" data-testid="scholarship-page"><iframe ref={ref} title="Scholarship application document" data-testid="scholarship-document" data-scholarship-storage="device-local" srcDoc={content} sandbox="allow-scripts allow-same-origin allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox" style={{height,width:'100%',display:'block',border:0,background:'transparent'}} /></div>;
};
export default Scholarship;
