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
export const portfolioSvg = icon => {
  const c=icon.color,art=icon.art;
  const defs='<defs><linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+c+'" stop-opacity=".96"/><stop offset="1" stop-color="#171b26"/></linearGradient></defs>';
  const app='<rect x="3" y="3" width="58" height="58" rx="15" fill="url(#tile)" stroke="'+c+'" stroke-width="1.3"/><rect x="6" y="6" width="52" height="52" rx="12" fill="none" stroke="#fff" stroke-opacity=".14"/><g stroke="#fff8ec" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
  const coin='<circle cx="32" cy="32" r="29" fill="url(#tile)" stroke="'+c+'" stroke-width="2"/><circle cx="32" cy="32" r="24" fill="none" stroke="#fff7e2" stroke-opacity=".64" stroke-width="1.2"/><circle cx="32" cy="32" r="26.5" fill="none" stroke="'+c+'" stroke-dasharray="1.5 2.1" stroke-width="1.5"/><g color="#fff2d5" stroke="#fff2d5" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
  const game='<path d="M23 13l-6-7m20 7 8-7" stroke="'+c+'" stroke-width="2.5" stroke-linecap="round"/><rect x="4" y="13" width="56" height="39" rx="9" fill="url(#tile)" stroke="'+c+'" stroke-width="1.5"/><rect x="9" y="16" width="43" height="32" rx="7" fill="#10131c" stroke="#f3e4cb" stroke-opacity=".45"/>'+art+'<path d="M13 20h35" stroke="#fff" opacity=".13"/><circle cx="56" cy="26" r="1.5" fill="#f4d7a0"/><circle cx="56" cy="33" r="1.5" fill="#18202a"/><path d="M15 52l-3 5m37-5 3 5" stroke="'+c+'" stroke-width="3" stroke-linecap="round"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+defs+(icon.kind==='coin'?coin:icon.kind==='game'?game:app)+'</svg>';
};
export const portfolioImage = icon => 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portfolioSvg(icon));
