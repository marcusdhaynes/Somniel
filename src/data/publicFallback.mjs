// Canonical public fallback content, used for immediate client rendering and
// build-time HTML pre-rendering. Firestore live content replaces these defaults.
const FOUNDER = {
  id: '1',
  name: 'Somniel Synchreaua',
  role: 'Founder',
  bio: 'Visionary leader with a passion for scalable systems and enterprise architecture.',
  photo: 'https://picsum.photos/seed/founder/200/200',
  vision: 'To build a global ecosystem of companies that redefine how enterprise technology serves humanity.'
};
const CHIEF_EXECUTIVE = {
  id: 'leadership-ceo-amal',
  name: 'Amal Esmail',
  role: 'Chief Executive Officer (Independent Contractor)',
  bio: '',
  photo: ''
};
const LEGACY_FOUNDER_NAMES = new Set(['Marcus Oniel', "Marcus O'Neil", 'Marcus O’Neil', 'Marcus D. Haynes']);

// Apply the published leadership roster to older saved CMS snapshots without
// rewriting Firestore or changing unrelated/custom leader details.
export function withPublishedLeadership(founders) {
  if (!Array.isArray(founders)) return [{ ...FOUNDER }, { ...CHIEF_EXECUTIVE }];
  let foundFounder = false;
  let foundExecutive = false;
  const roster = [];
  for (const person of founders) {
    const isFounder = person.name === FOUNDER.name || (person.id === FOUNDER.id && LEGACY_FOUNDER_NAMES.has(person.name));
    const isExecutive = person.name === CHIEF_EXECUTIVE.name || person.name === 'Amal N. M. Esmail' || person.id === CHIEF_EXECUTIVE.id;
    if (isFounder) {
      if (!foundFounder) roster.push({ ...person, name: FOUNDER.name, role: FOUNDER.role });
      foundFounder = true;
    } else if (isExecutive) {
      if (!foundExecutive) roster.push({ ...person, name: CHIEF_EXECUTIVE.name, role: CHIEF_EXECUTIVE.role });
      foundExecutive = true;
    } else {
      roster.push(person);
    }
  }
  if (!foundFounder) roster.push({ ...FOUNDER, id: roster.some(person => person.id === FOUNDER.id) ? 'leadership-founder-somniel' : FOUNDER.id });
  if (!foundExecutive) roster.push({ ...CHIEF_EXECUTIVE });
  return roster;
}

export const PUBLIC_DEFAULTS = {
  hero: {
    title: "Building the Future of Enterprise",
    subtitle: "Somniel Holdings LLC is a premier global investment firm managing a diverse portfolio of market-leading subsidiaries and experimental initiatives.",
    cta: "Explore Our Portfolio"
  },
  subsidiaries: [
    { 
      id: '1', 
      name: 'Somniel Tech', 
      description: 'Advanced software solutions for enterprise scale.', 
      logo: 'https://picsum.photos/seed/tech/200/200', 
      website: '#',
      longDescription: 'Somniel Tech is the core technology arm of Somniel Holdings, focusing on building scalable, high-performance software systems for the modern enterprise.'
    },
    { 
      id: '2', 
      name: 'Somniel Energy', 
      description: 'Sustainable energy infrastructure and research.', 
      logo: 'https://picsum.photos/seed/energy/200/200', 
      website: '#',
      longDescription: 'Somniel Energy is dedicated to pioneering sustainable energy solutions, from advanced solar infrastructure to next-generation battery storage.'
    }
  ],
  founders: [{ ...FOUNDER }, { ...CHIEF_EXECUTIVE }],
  projects: [
    { id: '1', name: 'Project X', description: 'Classified experimental initiative.', status: 'Active', isExperimental: true }
  ],
  // Solana devnet tokens built for Somniel. All three are test-network scaffolds
  // with fixed supply and revoked authorities — no monetary value, not for sale.
  // Verified on-chain (Nov 9, 2026): 1,000,000,000 supply, 6 decimals each,
  // mint / freeze / metadata-update authorities all null (revoked), Token-2022.
  // AMAL added and verified on-chain Nov 14, 2026, on the same terms.
  cryptos: [
    {
      id: 'crypto-somn',
      name: 'Somniel',
      symbol: 'SOMN',
      tagline: 'The token of the Somniel holding-company ecosystem.',
      description: 'Somniel (SOMN) is the token of the Somniel holding-company ecosystem — Somniel Holdings LLC, a Wyoming LLC, with multiple operating companies planned beneath it. Minted on Solana devnet on October 11, 2026, as a fixed-supply Token-2022 asset with all authorities revoked.',
      network: 'Solana Devnet',
      standard: 'Token-2022',
      mintAddress: 'HvvwXLSvAz97PVoJcodFNnb9GSFPSKNLUG3kZFiesnmo',
      decimals: 6,
      totalSupply: '1,000,000,000 SOMN',
      status: 'Live on Devnet',
      explorerUrl: 'https://explorer.solana.com/address/HvvwXLSvAz97PVoJcodFNnb9GSFPSKNLUG3kZFiesnmo?cluster=devnet',
      holderWallet: 'FDsKHfBWPPepJsBF8soVi9NiiHHja3CAkNMk3uwQVGUZ',
      holderLabel: 'Deployer wallet — holds all 1,000,000,000 SOMN',
      holderAta: 'DmfXUczDyNczv9oYnxVV4vAjCryho2U7dScJF3VNvnLV',
      logo: '',
      metadataUri: 'https://muse.ai/files/1376310518896029/1096555332960295/mod9m9tax0msktqn1p1r4eel/somniel-metadata.json',
      launched: 'October 11, 2026',
      mintRevoked: true,
      freezeRevoked: true,
      metadataRevoked: true,
      utility: [
        'Ecosystem token for Somniel Holdings LLC and its future operating companies',
        'Holding-company treasury and coordination asset — the entire fixed supply is held by the deployer wallet',
        'Planned access and membership utility across Somniel products as operating companies integrate it',
        'Shared Somniel scaffold standard — Token-2022 with mint, freeze, and metadata authorities all revoked',
        'USDC settles value wherever payments apply; SOMN coordinates access rather than acting as the payment rail',
      ],
      allocations: [
        'Deployer wallet — 100% — 1,000,000,000 SOMN — Entire fixed supply held by the deployer wallet; no distribution has taken place on devnet',
      ],
      products: [
        'Somniel Holdings LLC',
        'ProSeU',
        'Sennet',
        'Starborn',
        'Deltos',
        'Candlelight',
        'PHEME',
        'Calliopen',
      ],
      transactions: [
        'Mint creation: 3WRk6J3Z3Xs5QSpmsh8yCRCRVYsKx7UDJkwgXnvS9RLfEhYdBAv67MBkE9PWzYm9sZ2tCRCNEWTPnSGz3WGcUdNo',
        'Deployer ATA creation: 2rJ1WnK5GNU9x7hM4Vga47zz7UfCSL37pH8JRDQsNXSmYQDLPJ8h9JLpB2ibJojDgDQjjKeWGsNoxeRe4n6Y5SJv',
        'Supply mint: 2wpxcFDCZUvPqq8Pua59vvotz65aruU5Sfh86WTKzYZExj5gE5CmHrEbzSSmJdkYJhFXXFKmbf9SwfVteHzt7U5T',
        'Revoke mint authority: 3UvC7PZA5WXRGUKnLtaCMucAcKTXWuHrE1PSdiHNhSjcNRCizrSFVFb6m6YFJbKW2qVfGB17eakJCJ1Y1iQj5mz8',
        'Revoke freeze authority: ywj11UjPJu7zyqogJeuYVnCRy24unF7Lh4E1WSAfWyRdmWKSXRraq5uBAwputdBmB7jTzJDEp5Wsu8S3yQ3Lv1S',
        'Revoke metadata authority: 2JR6qp8TSRXq1UGSn8XURaRZqHWUr2xLDLpuqKHfCTZqXMstJkq2WbZ731beQnirMVjZvN6Rw4d2MfGdPzDoBcko',
      ],
      rescueShare: 'No revenue share is assigned to SOMN. Its role is the holding-company ecosystem token; the revenue-share mechanisms in this section sit with CERN (the Rescue Share) and AMAL (the Hope Share).',
      shareLabel: 'Revenue Share',
      blueprint: 'No separate blueprint — SOMN was minted on October 11, 2026 with the same scaffold build as CERN, documented in the on-chain report for that build; its full specification is the token data on this card.',
      mainnetNotes: 'Devnet scaffold only — no monetary value, no public sale. A mainnet mint would need a fresh wallet, real SOL for fees, permanent metadata hosting, and legal review first.',
    },
    {
      id: 'crypto-cern',
      name: 'Cernunnos',
      symbol: 'CERN',
      tagline: 'The accountable rescue economy.',
      description: 'Cernunnos (CERN) is the utility token of the Cernunnos animal-rescue fintech ecosystem — a for-profit software, payments and membership company where every transaction can become verified protection. The token is a utility and coordination layer, never the business model. Used for Rescue Pay, memberships, rewards, governance votes on rescue grants, and Rescue Card benefits.',
      network: 'Solana Devnet',
      standard: 'Token-2022',
      mintAddress: 'JC5P6U24CEQSJEAepW5CeShCu6iHMwLi3e95a2tbR9Lz',
      decimals: 6,
      totalSupply: '1,000,000,000 CERN',
      status: 'Live on Devnet',
      explorerUrl: 'https://explorer.solana.com/address/JC5P6U24CEQSJEAepW5CeShCu6iHMwLi3e95a2tbR9Lz?cluster=devnet',
      holderWallet: 'FDsKHfBWPPepJsBF8soVi9NiiHHja3CAkNMk3uwQVGUZ',
      holderLabel: 'Deployer wallet — holds all 1,000,000,000 CERN',
      holderAta: '8QeRB1JFpAVgyPL9UV14CFQ8JPnosxxiwG7iky7fsDZS',
      logo: 'crypto/cern-logo.jpg',
      metadataUri: 'https://muse.ai/files/1376310518896029/1462046949470052/dxav81vjsszenj8vmb7shbuk/cernunnos-metadata.json',
      launched: 'October 11, 2026',
      mintRevoked: true,
      freezeRevoked: true,
      metadataRevoked: true,
      utility: [
        'Rescue Pay — QR/NFC payments to verified cases and merchants (USDC settles value)',
        'Memberships and Rescue Passport benefits',
        'Rewards for verified rescue participation',
        'Governance votes on rescue grants',
        'Rescue Card benefits',
      ],
      allocations: [
        'Ecosystem rewards — 28% — 280M CERN — 10-year emission; usage milestones',
        'Community treasury — 20% — 200M CERN — Multisig; published proposals',
        'Company treasury — 18% — 180M CERN — 6-month cliff; 48-month linear',
        'Founder — 12% — 120M CERN — 12-month cliff; 48-month linear',
        'Rescue incentives — 10% — 100M CERN — 10-year grants/rewards; not rescue cash',
        'Liquidity — 7% — 70M CERN — Locked positions; staged deployment',
        'Team / advisors — 3% — 30M CERN — 12-month cliff; 36-month linear',
        'Early users — 2% — 20M CERN — Sybil-screened claims over 24 months',
      ],
      products: [
        'Verified animal pages',
        'Public Rescue Ledger',
        'Self-custodial wallet (external connection first)',
        'Rescue Pay (USDC settlement)',
        'NFC Rescue Card',
        'Shelter portal',
        'Memberships & Rescue Passport',
      ],
      transactions: [
        'Mint creation: 2tinQ9W84aKhzRdLWxcnHMywZQnaVao64JwbJbUz22fugFvLQjh9DajkhS1wfgtimTAxMgw1ePvAJf2QebW7bRDW',
        'Deployer ATA creation: 5HfYWQGZ3LQGiRuLzFtDP51ufu3323yY4ogjyLBKXkvhX26ihaNhZKuaFeCQ9HhYQdMrAhbq4FRMkSGo5XQs9c4p',
        'Supply mint: 4pzc2scxaW3sFvTUMDPVmwCuvTbCaro7ykUFbESRTK6fqCkoELGDaHgZaHx4pdvczqsF1pBmRvZEDM13QoXv4XB9',
        'Revoke mint authority: 3jB8D7e2cTZ2fPgNCZPf5ppMYV1MrBbyf6mXd1LHGHVDswamP3LDpkc6Q9m4hBoCJrn8nU9oVbidSpFcyBTbkuYZ',
        'Revoke freeze authority: 3DAQQ5uK1nud4fQkv8WTd6GQcjsjxGYRERGy65wmBxsnv2daRDonDVrKvaBPb2qpnFKAQmmcH81RhqF3A6qfWzdp',
        'Revoke metadata authority: 3x4ECPUriE3CJWNZGnMhVGxwJ9E5t2SJUW54i9k2v5Df2sBdKWiMo4JDXU8Papcu4Jd1r4gSYPg2uKmaM8qjzQed',
      ],
      rescueShare: '12% of recognized net platform revenue, permanently assigned to the Rescue Share.',
      blueprint: 'Cernunnos Blueprint v1.0 — 40-page implementation-ready blueprint, October 10, 2026. Covers tokenomics, revenue and rescue-allocation model, legal structure, trust architecture, product specs, tech stack, and a 30-day launch plan.',
      mainnetNotes: 'Mainnet gate (per blueprint): legal review before any mainnet token, permanent metadata hosting (Arweave/IPFS) instead of the expiring file link, fresh mainnet wallet + real SOL, and a re-run of the mint script against mainnet. The blueprint recommends plain SPL at 9 decimals on mainnet; the devnet scaffold as built is Token-2022 at 6 decimals. No public token sale at start; USDC settles value and CERN coordinates access.',
    },
    {
      id: 'crypto-amal',
      name: 'Amal',
      symbol: 'AMAL',
      tagline: 'A hope for girls and women whose universities are closed to them.',
      description: 'Amal (AMAL) is the token of a scholarship ecosystem built under Somniel Holdings LLC. "Amal" is Arabic for hope. AMAL funds law scholarships for girls and women in places where that education is banned, dangerous, or unaffordable, paid to universities directly from a restricted Scholarship Fund. Scholarships are paid in USDC/fiat from real revenue, never from token price. Minted on Solana devnet on November 14, 2026, as a fixed-supply Token-2022 asset with all authorities revoked.',
      network: 'Solana Devnet',
      standard: 'Token-2022',
      mintAddress: '6zu9wwiMhk6domy6PkaNcVDa4hK2b1XEXqsNPSQcwNWq',
      decimals: 6,
      totalSupply: '1,000,000,000 AMAL',
      status: 'Live on Devnet',
      explorerUrl: 'https://explorer.solana.com/address/6zu9wwiMhk6domy6PkaNcVDa4hK2b1XEXqsNPSQcwNWq?cluster=devnet',
      holderWallet: 'FDsKHfBWPPepJsBF8soVi9NiiHHja3CAkNMk3uwQVGUZ',
      holderLabel: 'Deployer wallet — holds all 1,000,000,000 AMAL',
      holderAta: '6uhsvi2arJTdjC25JuuKxoc6XLe9PHk5QKpKZmdWJW69',
      logo: '',
      metadataUri: 'https://muse.ai/files/1376310518896029/1773352147107588/h02znsp6r1zk1v6xa3gs2q9k/amal-metadata.json',
      launched: 'November 14, 2026',
      mintRevoked: true,
      freezeRevoked: true,
      metadataRevoked: true,
      utility: [
        'Governance votes on scholarship grant regions and categories — never on individual recipients',
        'Membership and access across the AMAL ecosystem, including Amal Academy',
        'Learn-to-earn rewards for ecosystem participation',
        'Utility and coordination only — not a security, and no return is promised',
      ],
      allocations: [
        'Scholarship Endowment Treasury — 40% — 400M AMAL — Multisig; released only against verified scholarship needs',
        'Ecosystem & Learn-to-Earn Rewards — 20% — 200M AMAL — Usage-based rewards',
        'Liquidity — 15% — 150M AMAL — Mainnet, later; staged deployment',
        'Operations & Team — 15% — 150M AMAL — 4-year vesting; 1-year cliff',
        'University/NGO Partners & Reserves — 10% — 100M AMAL — Partner grants and reserves',
      ],
      products: [
        'Amal Academy',
        'Sponsor-a-Scholar',
        'Public Scholarship Ledger',
        'ProSeU',
      ],
      transactions: [
        'Mint creation: 5Nwh4TaeSPhgBH8VR3hrjTSkfBWEobXCcwjRS4hyVzwr8j82ape5r5npgoPWE31SgzbzMRkjq1DvkncSQBQU7BCb',
        'Deployer ATA creation: 4ESNAWhWHuWP8fQqU7CmiWWRhTFB3izQyacEYu4vHqcSNmHzgZ5xc2G6PYEM7UvXE2TvBWe1syyGpTwMx5yWFL9C',
        'Supply mint: YveT16ToHVHfp59oQuzsykH2qfaQ9TkC9vsD8NdFspd4BZds4oX6YMt9WWc3SPa5GnBqEqX5tVGkmwtdNiiqqs9',
        'Revoke mint authority: 2ULUrUxc9z6moPYmRFE2Ujcv6HtXdwioUBt4gEHoKEu9KZUZTvor3PvYjyYWRJri5uM3DL1fAVTsWiPy7GyyZqJi',
        'Revoke freeze authority: cak4DqAzAmuXWC9RU9kokaWAdYsd85rFycBDdZsjHJgMJYFGq6JKMD6egDHWUQXSVrqrwaskWajsSGsKtyS9GZN',
        'Revoke metadata authority: 5Au6WLJTjpFnpgU6Dt9BSV9sT2BcsYg81cLjwooDc2uvNRY4M4QqUwf8ovZPkKHap1PxnnAT5txbqi1bFSH8Xbbf',
      ],
      rescueShare: '25% of net revenue from AMAL-branded products, plus 100% of earmarked Sponsor-a-Scholar and donation money, goes to the restricted Scholarship Fund.',
      shareLabel: 'Hope Share',
      blueprint: 'AMAL Blueprint — 18-page investor brief, November 14, 2026. Covers the scholarship model and cost ladder, the Hope Share, token allocation, revenue scenarios for Somniel Holdings LLC and the Scholarship Fund, safeguarding and consent rules, and the mainnet gate.',
      mainnetNotes: 'Mainnet gate (per blueprint): legal review first (securities and charitable-solicitation), the written-consent gate, a fiscal-sponsor structure for the Scholarship Fund, permanent metadata hosting (Arweave/IPFS) instead of the expiring file link, fresh mainnet wallet + real SOL, and a re-run of the mint script against mainnet. Sponsor-a-Scholar revenue in fiat comes before any mainnet token; no public token sale at launch.',
    },
  ],
};
