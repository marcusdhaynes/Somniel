// Original portfolio art, not application screenshots or official asset replacements.
const specs = [
  [
    "Minternet",
    "minternet",
    "app",
    "#4e8de6",
    "Minimal web browser",
    "<circle cx='32' cy='32' r='17'/><path d='M15 32h34M32 15c-11 10-11 24 0 34m0-34c11 10 11 24 0 34'/><path d='M24 36l8-12 8 12'/>",
    "minternet"
  ],
  [
    "Somniel",
    "somniel",
    "app",
    "#d7ad67",
    "Somniel website and company portal",
    "<path d='M33 12l6 13 13 7-13 6-6 14-7-14-14-6 14-7z'/><circle cx='32' cy='32' r='9'/>",
    ""
  ],
  [
    "Somniel Login",
    "somniel-login",
    "app",
    "#9684e0",
    "Shared sign-in module for Somniel applications",
    "<path d='M20 29h24v21H20zM23 29v-7a9 9 0 0 1 18 0v7'/><circle cx='32' cy='38' r='3'/><path d='M32 41v4'/>",
    null
  ],
  [
    "Iris",
    "iris",
    "app",
    "#d475b9",
    "Communications and calls",
    "<path d='M12 32c10-15 30-15 40 0-10 15-30 15-40 0z'/><circle cx='32' cy='32' r='8'/><path d='M32 24v16M24 32h16'/>",
    "iris"
  ],
  [
    "Confluence",
    "confluence",
    "app",
    "#5dbac9",
    "Communications and shared conversation",
    "<path d='M12 17h26v20H23l-8 7v-7h-3zM32 26h20v19H46l-6 6v-6h-8'/><path d='M18 24h13m-13 6h10'/>",
    "confluence"
  ],
  [
    "MeTABolic",
    "metabolic",
    "app",
    "#f28c55",
    "Fitness and metabolic tracking",
    "<path d='M15 38h10l5-16 6 25 5-13h8'/><circle cx='32' cy='32' r='21' opacity='.45'/><path d='M25 15c4-6 10-6 14 0'/>",
    "metabolic"
  ],
  [
    "ProSeU",
    "proseu",
    "app",
    "#9c74c7",
    "Legal education",
    "<path d='M32 14v33M20 47h24M15 23h34M18 23l-7 15h14zM46 23l-7 15h14z'/><circle cx='32' cy='15' r='2'/>",
    "proseu"
  ],
  [
    "SDGGold",
    "sdggold",
    "app",
    "#e2c84f",
    "Mastery learning and student development",
    "<path d='M13 24l19-10 19 10-19 10zM20 30v13c7 6 17 6 24 0V30M51 24v17'/><path d='M28 40h8'/>",
    "sdggold"
  ],
  [
    "PluTrade",
    "plutrade",
    "app",
    "#40bf99",
    "Trading tools",
    "<path d='M14 48V18m0 30h38M19 40l9-10 9 4 14-19'/><path d='M42 15h9v9M24 43h3m7-1h3m7-4h3'/>",
    "plutrade"
  ],
  [
    "SOMN COIN",
    "somn-coin",
    "coin",
    "#c8a369",
    "Somniel test-network token scaffold; no monetary value or sale asserted",
    "<path d='M39 20c-11-7-23 7-10 12l8 2c11 4 2 17-12 9M32 12v40'/>",
    null
  ],
  [
    "Pheme",
    "pheme",
    "app",
    "#f06270",
    "News reader",
    "<path d='M14 17h35v30H14zM20 23h12v12H20zM37 23h6m-6 5h6m-6 6h6M20 40h23'/>",
    "pheme"
  ],
  [
    "Subversion",
    "subversion",
    "app",
    "#719ed2",
    "Subtitle editing",
    "<rect x='12' y='17' width='40' height='30' rx='4'/><path d='M18 34h12m4 0h12M18 40h9m4 0h15M27 23l10 4-10 4z'/>",
    "subversion"
  ],
  [
    "Marmaladeum",
    "marmaladeum",
    "app",
    "#f5ab42",
    "Shared video viewing",
    "<path d='M32 16c-10 0-18 9-18 18s8 15 18 15 18-6 18-15-8-18-18-18zM27 24l15 10-15 10z'/><path d='M27 14l-5-5m14 5 6-5'/>",
    "marmaladeum"
  ],
  [
    "Calliopen",
    "calliopen",
    "app",
    "#b78860",
    "Writing and manuscripts",
    "<path d='M15 16h24v33H15zM22 25h10m-10 7h10m-10 7h10M33 40l13-23 6 4-13 23-8 4z'/>",
    "calliopen"
  ],
  [
    "Deltos",
    "deltos",
    "app",
    "#7e9ee0",
    "Somniel productivity application",
    "<path d='M32 13l18 34H14zM32 25l9 17H23z'/><path d='M32 13v12'/>",
    "deltos"
  ],
  [
    "Mnemosyne",
    "mnemosyne",
    "app",
    "#56c1ac",
    "Photo collection and management",
    "<rect x='12' y='16' width='40' height='32' rx='5'/><circle cx='39' cy='24' r='4'/><path d='M16 44l13-16 8 10 5-6 8 12z'/>",
    "mnemosyne"
  ],
  [
    "ChatGPT Backup",
    "chatgptbackup",
    "app",
    "#97c572",
    "Conversation backup",
    "<path d='M13 15h30v23H23l-8 8v-8h-2zM31 28h20v21H31zM37 38l4 4 7-9'/><path d='M19 22h17m-17 6h11'/>",
    "chatgptbackup"
  ],
  [
    "Enumu",
    "enumu",
    "app",
    "#cf91de",
    "Batch file renaming",
    "<path d='M14 16h36v32H14zM22 25h6m-6 8h6m-6 8h6m6-16h9m-9 8h9m-9 8h9'/><circle cx='18' cy='25' r='1'/>",
    "enumu"
  ],
  [
    "Axiom",
    "axiom",
    "app",
    "#de6e65",
    "Image compression",
    "<rect x='15' y='19' width='34' height='26' rx='3'/><path d='M17 37l10-11 9 11 6-7 6 7M10 12l9 9m0-7v7h-7m42 31-9-9m0 7v-7h7'/>",
    "axiom"
  ],
  [
    "Calypso",
    "calypso",
    "app",
    "#699fbd",
    "Lightweight AI workspace",
    "<path d='M12 29c7-14 14-14 20 0s13 14 20 0M12 40c7-14 14-14 20 0s13 14 20 0'/><circle cx='32' cy='19' r='3'/>",
    "calypso"
  ],
  [
    "Seneternal",
    "seneternal",
    "game",
    "#b67f43",
    "Tabletop card game",
    "<rect x='15' y='20' width='32' height='24' rx='2' fill='#30291d' stroke='#dfbb73'/><rect x='18' y='24' width='10' height='14' rx='1' fill='#d3ae65'/><rect x='31' y='24' width='10' height='14' rx='1' fill='#7d4039'/><path d='M22 28l3 3-3 3-3-3z' fill='#603e2a'/><circle cx='36' cy='30' r='2' fill='#e3b96d'/>",
    "seneternal"
  ],
  [
    "Starborn",
    "starborn",
    "game",
    "#676be2",
    "Tabletop RPG character management representative art",
    "<rect x='13' y='19' width='36' height='26' fill='#222444'/><circle cx='24' cy='29' r='5' fill='#c7c4e3'/><path d='M17 39c1-7 13-7 14 0z' fill='#777dd7'/><path d='M35 24h10m-10 4h8m-8 4h6' stroke='#c7c4e3' stroke-width='1.5'/><path d='M39 34l5 4-5 5-5-5z' fill='#e9c37b'/>",
    "starborn"
  ],
  [
    "Wishless",
    "wishless",
    "game",
    "#a6a079",
    "Fantasy adventure game representative art",
    "<rect x='13' y='19' width='36' height='26' fill='#272a3e'/><circle cx='39' cy='25' r='5' fill='#e9c37b'/><path d='M13 43l12-17 8 11 7-8 9 14z' fill='#687458'/><path d='M26 43v-8l3-4 3 4v8z' fill='#ebd9a8'/>",
    "wishless"
  ],
  [
    "AMAL COIN",
    "amal-coin",
    "coin",
    "#df8d9f",
    "Somniel test-network token scaffold; no monetary value or sale asserted",
    "<path d='M32 46C13 34 16 20 25 20c4 0 7 3 7 6 0-3 3-6 7-6 9 0 12 14-7 26z'/>",
    null
  ],
  [
    "CERN COIN",
    "cern-coin",
    "coin",
    "#81c8d9",
    "Somniel test-network token scaffold; no monetary value or sale asserted",
    "<ellipse cx='32' cy='32' rx='20' ry='8'/><ellipse cx='32' cy='32' rx='20' ry='8' transform='rotate(60 32 32)'/><ellipse cx='32' cy='32' rx='20' ry='8' transform='rotate(120 32 32)'/><circle cx='32' cy='32' r='3' fill='currentColor'/>",
    null
  ]
];
export const PORTFOLIO_ICONS = Object.freeze(Object.fromEntries(specs.map(([name,slug,kind,color,description,art,route])=>[name,Object.freeze({name,slug,kind,color,description,art,route})])));
export const portfolioLink = (icon,base) => icon.route===null ? base+'trust/portfolio/'+icon.slug+'/' : icon.route==='' ? base : base+icon.route+'/';
// Tactile front-view leather-textile patch: padded diamond quilting, stitched
// perimeter, fine woven grain, and a raised cream appliqué of the original
// app-specific symbol. The non-app generators below are byte-for-byte unchanged.
const mixColor = (hex,to,weight) => {
  const n=parseInt(hex.slice(1),16), m=parseInt(to.slice(1),16);
  return '#'+[16,8,0].map(shift=>Math.round(((n>>shift)&255)*(1-weight)+((m>>shift)&255)*weight).toString(16).padStart(2,'0')).join('');
};
const appPatchSvg = icon => {
  const c=icon.color, dark=mixColor(c,'#160710',.65), deep=mixColor(c,'#150a10',.41), body=mixColor(c,'#160910',.26), mid=mixColor(c,'#302019',.13), light=mixColor(c,'#fff1d7',.15);
  const art=icon.art;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" data-style="quilted-embroidered-patch">
  <defs>
    <linearGradient id="patch-edge" x1="0" y1="0" x2=".78" y2="1"><stop stop-color="${light}"/><stop offset=".18" stop-color="${mid}"/><stop offset=".57" stop-color="${deep}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <linearGradient id="patch-base" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="${c}"/><stop offset=".56" stop-color="${body}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
    <radialGradient id="quilt-pad" cx=".28" cy=".17" r=".99"><stop stop-color="${light}"/><stop offset=".35" stop-color="${mid}"/><stop offset=".76" stop-color="${body}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
    <linearGradient id="cream-edge" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff6da"/><stop offset=".44" stop-color="#eee1bd"/><stop offset="1" stop-color="#aa8d6f"/></linearGradient>
    <linearGradient id="cream-face" x1="0" y1="0" x2=".78" y2="1"><stop stop-color="#fff8e3"/><stop offset=".55" stop-color="#f6e8cc"/><stop offset="1" stop-color="#d6bd93"/></linearGradient>
    <pattern id="diamond-quilting" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="15" height="15" fill="${deep}"/>
      <rect x=".16" y=".16" width="14.68" height="14.68" rx=".92" fill="url(#quilt-pad)"/>
      <path d="M.75 12V2.25Q.75 .75 2.25 .75H12" stroke="${light}" opacity=".49" stroke-width=".38" fill="none"/>
      <path d="M14.25 3v9q0 2.25-2.25 2.25H3" stroke="${dark}" opacity=".75" stroke-width=".43" fill="none"/>
      <rect x=".52" y=".52" width="13.96" height="13.96" rx=".85" fill="none" stroke="${dark}" stroke-width=".34" stroke-dasharray=".45 .95" stroke-linecap="round" opacity=".84"/>
      <rect x="1.1" y="1.1" width="12.8" height="12.8" rx="1.2" fill="none" stroke="#fff0d7" stroke-width=".16" stroke-dasharray=".35 1.2" opacity=".27"/>
    </pattern>
    <pattern id="woven-grain" width="1.1" height="1.1" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
      <path d="M0 .16H1.1M0 .73H1.1" stroke="#fff8e3" stroke-width=".11" opacity=".19"/><path d="M.24 0v1.1M.82 0v1.1" stroke="#190d13" stroke-width=".12" opacity=".17"/>
    </pattern>
    <clipPath id="quilt-clip"><rect x="5.2" y="4.6" width="53.6" height="53.8" rx="12.3"/></clipPath>
    <filter id="patch-shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="1.9" stdDeviation="1.45" flood-color="#171013" flood-opacity=".42"/></filter>
    <filter id="applique-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".45" dy=".95" stdDeviation=".65" flood-color="${dark}" flood-opacity=".91"/></filter>
  </defs>
  <rect x="3.3" y="2.8" width="57.4" height="58.1" rx="14.3" fill="url(#patch-edge)" stroke="${dark}" stroke-width=".55" filter="url(#patch-shadow)"/>
  <rect x="4.2" y="3.7" width="55.6" height="55.8" rx="13.4" fill="url(#patch-base)"/>
  <g clip-path="url(#quilt-clip)">
    <rect x="5" y="4.5" width="54" height="54" fill="url(#diamond-quilting)"/>
    <rect x="4.8" y="4.4" width="54.4" height="54.2" fill="url(#woven-grain)"/>
    <path d="M5 50C11 59 51 59 59 50V62H5z" fill="${dark}" opacity=".13"/>
    <path d="M5 13C9 3 51 3 59 13V4H5z" fill="#fff8e3" opacity=".08"/>
  </g>
  <rect x="5.5" y="5.1" width="53" height="53.2" rx="12.4" fill="none" stroke="${dark}" stroke-width=".55" opacity=".66"/>
  <rect x="6.25" y="5.85" width="51.5" height="51.7" rx="11.6" fill="none" stroke="${dark}" stroke-width=".43" stroke-dasharray=".45 1.05" stroke-linecap="round"/>
  <rect x="6.85" y="6.45" width="50.3" height="50.5" rx="11" fill="none" stroke="#fff3db" stroke-width=".17" stroke-dasharray=".4 1.15" stroke-linecap="round" opacity=".38"/>
  <path d="M5 18Q5 5.1 18 4.8H46Q59 5.1 59 18" fill="none" stroke="${light}" stroke-width=".64" stroke-linecap="round" opacity=".68"/>
  <g stroke-linecap="round" stroke-linejoin="round" fill="none" transform="translate(32 32) scale(.91) translate(-32 -32)">
    <g stroke="${dark}" stroke-width="4.2" filter="url(#applique-shadow)">${art}</g>
    <g stroke="url(#cream-edge)" stroke-width="3.85">${art}</g>
    <g stroke="url(#cream-face)" stroke-width="3.15">${art}</g>
    <g stroke="#fff9e7" stroke-width=".86" opacity=".62" transform="translate(-.16 -.25)">${art}</g>
    <g stroke="#a58b70" stroke-width=".23" stroke-dasharray=".32 .95" opacity=".78">${art}</g>
  </g>
  </svg>`;
};
export const portfolioSvg = icon => {
  if(icon.kind==='app')return appPatchSvg(icon);
  const c=icon.color,art=icon.art;
  const defs='<defs><linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+c+'" stop-opacity=".96"/><stop offset="1" stop-color="#171b26"/></linearGradient></defs>';
  const app='<rect x="3" y="3" width="58" height="58" rx="15" fill="url(#tile)" stroke="'+c+'" stroke-width="1.3"/><rect x="6" y="6" width="52" height="52" rx="12" fill="none" stroke="#fff" stroke-opacity=".14"/><g stroke="#fff8ec" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
  const coin='<circle cx="32" cy="32" r="29" fill="url(#tile)" stroke="'+c+'" stroke-width="2"/><circle cx="32" cy="32" r="24" fill="none" stroke="#fff7e2" stroke-opacity=".64" stroke-width="1.2"/><circle cx="32" cy="32" r="26.5" fill="none" stroke="'+c+'" stroke-dasharray="1.5 2.1" stroke-width="1.5"/><g color="#fff2d5" stroke="#fff2d5" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
  const game='<path d="M23 13l-6-7m20 7 8-7" stroke="'+c+'" stroke-width="2.5" stroke-linecap="round"/><rect x="4" y="13" width="56" height="39" rx="9" fill="url(#tile)" stroke="'+c+'" stroke-width="1.5"/><rect x="9" y="16" width="43" height="32" rx="7" fill="#10131c" stroke="#f3e4cb" stroke-opacity=".45"/>'+art+'<path d="M13 20h35" stroke="#fff" opacity=".13"/><circle cx="56" cy="26" r="1.5" fill="#f4d7a0"/><circle cx="56" cy="33" r="1.5" fill="#18202a"/><path d="M15 52l-3 5m37-5 3 5" stroke="'+c+'" stroke-width="3" stroke-linecap="round"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+defs+(icon.kind==='coin'?coin:icon.kind==='game'?game:app)+'</svg>';
};
export const portfolioImage = icon => 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portfolioSvg(icon));
