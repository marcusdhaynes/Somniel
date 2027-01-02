import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Building2, ChevronDown, CircleDashed, FileCheck2, FileText, GitBranch, Landmark, LockKeyhole, Scale, ShieldCheck, Sprout, Users } from 'lucide-react';
import { TRUST_OVERVIEW as trust } from '../../data/trustOverview.mjs';
import { DOCUMENT_CENTER as documentCenter, TRUST_DOCUMENTS as trustDocuments } from '../../data/trustDocuments.mjs';
import { useTheme } from '../../context/ThemeContext';
import { PORTFOLIO_ICONS, portfolioLink, portfolioImage, portfolioDesignColor } from '../../data/trustPortfolioIcons.mjs';
import './trust.css';

const pillarIcons = [LockKeyhole, Sprout, Scale];
const timelineIcons = [FileText, FileCheck2, CircleDashed];

// An original, abstract tree with three growth rings: an editorial motif,
// not a registered mark, official seal or asserted family crest.
const LegacyTree: React.FC = () => (
  <svg className="trust-emblem" viewBox="0 0 320 320" aria-hidden="true" focusable="false" fill="none">
    <defs>
      <linearGradient id="trust-tree-gold" x1="55" y1="20" x2="263" y2="304" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fbe2aa" /><stop offset=".55" stopColor="#e8c48c" /><stop offset="1" stopColor="#95734a" />
      </linearGradient>
      <radialGradient id="trust-tree-glow">
        <stop stopColor="#e8c48c" stopOpacity=".2" /><stop offset="1" stopColor="#e8c48c" stopOpacity="0" />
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

const PortfolioGroup: React.FC<{ group: {name:string; apps:string[]}; index:number }> = ({group,index}) => {
  const {iconStyle}=useTheme();
  const navigate=useNavigate();
  const [selected,setSelected] = useState<string|null>(null);
  const [hovered,setHovered] = useState<string|null>(null);
  const [focused,setFocused] = useState<string|null>(null);
  const label = hovered || focused || selected;
  return <article className="trust-portfolio-card">
    <div className="trust-portfolio-card-heading"><span className="trust-portfolio-index" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><h4>{group.name}</h4></div>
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
    <div className="trust-portfolio-icon-label" aria-live="polite" aria-atomic="true" data-visible={!!label} style={label ? {backgroundColor:portfolioDesignColor(PORTFOLIO_ICONS[label],iconStyle)} : undefined}>{label || '\u00a0'}</div>
  </article>;
};

const Trust: React.FC = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = 'The Trust | Somniel';
    return () => { document.title = previous; };
  }, []);
  const vanguard = trust.vanguard;
  const cashflow = trust.cashflowChart;
  const license = trust.softwareLicense;
  return (
    <div className="trust-page" data-testid="trust-page">
      <header className="trust-hero">
        <div className="trust-hero-copy">
          <p className="trust-eyebrow">{trust.eyebrow}</p>
          <h1>{trust.title}</h1>
          <p className="trust-headline">{trust.headline}</p>
          <p className="trust-intro">{trust.introduction}</p>
          <div className="trust-hero-status" aria-label="Current legal status">
            <span className="trust-status-dot" aria-hidden="true" />
            <strong>{trust.status}</strong>
          </div>
          <span className="trust-rule" aria-hidden="true"><i /></span>
        </div>
        <div className="trust-art">
          <LegacyTree />
          <span aria-hidden="true">Continuity &nbsp; · &nbsp; Legacy</span>
        </div>
      </header>

      <section className="trust-status-board" aria-label="Draft status and intended ownership">
        <article className="trust-status-card">
          <div className="trust-status-meta"><FileText size={17} aria-hidden="true" /><span>Current Status</span></div>
          <h2>{trust.status}</h2>
          <div className="trust-draft-date">Drafted {trust.draftDate}</div>
          <p>{trust.statusDescription}</p>
        </article>
        <article className="trust-ownership-card">
          <div className="trust-status-meta"><Building2 size={17} aria-hidden="true" /><span>Proposed, Not Current</span></div>
          <div className="trust-ownership-number">{trust.proposedInterest}</div>
          <h2>{trust.ownershipLabel}</h2>
          <p>{trust.ownershipNote}</p>
        </article>
      </section>

      <section className="trust-concept" aria-labelledby="trust-concept-title">
        <div>
          <p className="trust-section-label">The Long View</p>
          <h2 id="trust-concept-title">{trust.conceptTitle}</h2>
        </div>
        <p>{trust.concept}</p>
      </section>

      <section className="trust-pillars" aria-labelledby="trust-values-title">
        <p className="trust-section-label">The Proposed Trust Type</p>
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
                <span className="trust-card-tag">{value.tag}</span>
                <p>{value.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="trust-section" aria-labelledby="trust-timeline-title">
        <header className="trust-section-heading">
          <p className="trust-section-label">01 / Formation</p>
          <h2 id="trust-timeline-title">{trust.timelineTitle}</h2>
        </header>
        <ol className="trust-timeline">
          {trust.timeline.map((step, index) => {
            const Icon = timelineIcons[index];
            return <li className={index === 0 ? 'trust-timeline-step is-current' : 'trust-timeline-step'} key={step.title}>
              <div className="trust-timeline-node"><Icon size={19} aria-hidden="true" /><span>0{index + 1}</span></div>
              <span className="trust-card-tag">{step.label}</span>
              <h3>{step.title}</h3><p>{step.description}</p>
            </li>;
          })}
        </ol>
      </section>

      <section className="trust-section trust-structure" aria-labelledby="trust-structure-title">
        <header className="trust-section-heading">
          <p className="trust-section-label">02 / Structure</p>
          <h2 id="trust-structure-title">{trust.structureTitle}</h2>
          <p>{trust.structureIntro}</p>
        </header>
        <div className="trust-diagram">
          <h3 className="trust-chart-title">{trust.ownershipChart.title}</h3>
          <div className="trust-chart-legend" aria-hidden="true"><span><i />{trust.ownershipChart.ownershipLegend}</span><span><i className="is-dashed" />{trust.ownershipChart.licensingLegend}</span></div>
          <div className="trust-hierarchy" aria-label="Proposed equity ownership">
            <article className="trust-diagram-node trust-hierarchy-owner trust-chart-trust">
              <span className="trust-role-icon"><Landmark size={23} aria-hidden="true" /></span>
              <span className="trust-card-tag">{trust.ownershipChart.trust.label}</span>
              <h3>{trust.ownershipChart.trust.title}</h3><p>{trust.ownershipChart.trust.description}</p>
            </article>
            <article className="trust-diagram-node trust-hierarchy-owner trust-chart-veteran">
              <span className="trust-role-icon"><Users size={23} aria-hidden="true" /></span>
              <span className="trust-card-tag">{vanguard.owner.label}</span>
              <h3>{vanguard.owner.title}</h3><p>{vanguard.owner.description}</p>
            </article>
            <div className="trust-equity-edges" aria-hidden="true">
              <svg viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">
                <defs><marker id="trust-equity-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6z" fill="currentColor" /></marker></defs>
                <path d="M250 0V96" /><path d="M250 0V14Q250 27 267 27H690Q716 27 716 50V96" /><path d="M750 0V96" />
              </svg>
              <span className="trust-edge-label trust-edge-holdings">{trust.ownershipChart.holdingsEdge}</span>
              <span className="trust-edge-label trust-edge-minority">{trust.ownershipChart.minorityEdge}</span>
              <span className="trust-edge-label trust-edge-veteran">{trust.ownershipChart.veteranEdge}</span>
            </div>
            <article className="trust-diagram-node trust-hierarchy-llc trust-chart-holdings">
              <span className="trust-role-icon"><Building2 size={23} aria-hidden="true" /></span>
              <span className="trust-card-tag">{trust.structure.company.label}</span>
              <h3>{trust.structure.company.title}</h3>
              <div className="trust-equity-summary"><strong>100%</strong><span>Trust Ownership</span></div>
              <p>{trust.structure.company.description}</p>
            </article>
            <article className="trust-diagram-node trust-hierarchy-llc trust-chart-vanguard">
              <span className="trust-role-icon"><Building2 size={23} aria-hidden="true" /></span>
              <span className="trust-card-tag">{vanguard.company.label}</span>
              <h3>{vanguard.company.title}</h3>
              <div className="trust-equity-split"><div><strong>51%</strong><span>Direct Veteran Ownership</span></div><div><strong>49%</strong><span>Passive Trust Interest</span></div></div>
              <p>{vanguard.company.description}</p><span className="trust-vanguard-status">{vanguard.status}</span>
            </article>
          </div>
          <div className="trust-chart-economics"><h3>{trust.ownershipChart.economicsTitle}</h3><p>{trust.ownershipChart.economics}</p></div>
          <div className="trust-chart-roles"><h3>{trust.ownershipChart.trustRolesTitle}</h3>
            <div className="trust-chart-role-grid">{[trust.structure.grantor,trust.structure.trustee,trust.structure.beneficiaries,trust.structure.manager].map(role => <article className="trust-diagram-node" key={role.title}><span className="trust-card-tag">{role.label}</span><h3>{role.title}</h3><p>{role.description}</p></article>)}</div>
          </div>
          <div className="trust-commercial-bridge">
            <div className="trust-commercial-names"><span>Somniel Holdings LLC</span><span aria-hidden="true" className="trust-commercial-dash" /><GitBranch size={23} aria-hidden="true" /><span aria-hidden="true" className="trust-commercial-dash" /><span>Somniel Vanguard LLC</span></div>
            <h3>{vanguard.relationshipTitle}</h3><p>{vanguard.relationship}</p>
          </div>
          <p className="trust-small-note">{trust.roleNote}</p>
        </div>
      </section>

      <section className="trust-section trust-cashflow-section" aria-labelledby="trust-cashflow-title">
        <header className="trust-section-heading"><h2 id="trust-cashflow-title">{cashflow.title}</h2><p>{cashflow.intro}</p></header>
        <div className="trust-diagram trust-cashflow">
          <div className="trust-chart-legend trust-cashflow-legend"><span><i className="cash-receipt-line" />{cashflow.receiptsLegend}</span><span><i className="is-dashed" />{cashflow.licenseLegend}</span><span><i />{cashflow.distributionsLegend}</span></div>
          <section className="trust-portfolio" aria-labelledby="trust-portfolio-title">
            <header className="trust-portfolio-heading"><h3 id="trust-portfolio-title">{cashflow.portfolio.title}</h3><p>{cashflow.portfolio.intro}</p></header>
            <div className="trust-portfolio-grid">
              {cashflow.portfolio.groups.map((group,index)=><PortfolioGroup key={group.name} group={group} index={index} />)}
            </div>
            <p className="trust-portfolio-note">{cashflow.portfolio.note}</p>
          </section>
          <div className="trust-portfolio-collection">
            <div className="trust-portfolio-connector" aria-hidden="true"><ArrowDown size={20} /></div>
            <article><span className="trust-card-tag">Portfolio to Holdings</span><h3>{cashflow.portfolio.collectionTitle}</h3><p>{cashflow.portfolio.collection}</p></article>
            <div className="trust-portfolio-connector"><ArrowDown size={20} aria-hidden="true" /><span>{cashflow.portfolio.connector}</span></div>
          </div>
          <div className="trust-cashflow-pair">
            {[cashflow.holdingsSource,cashflow.vanguardSource].map(node => <article key={node.title} className="trust-diagram-node trust-cashflow-card"><span className="trust-card-tag">{node.label}</span><h3>{node.title}</h3><p>{node.description}</p></article>)}
          </div>
          <div className="trust-cashflow-pair cash-receipt-connectors" aria-hidden="true"><span><ArrowDown size={20} />Direct Receipts</span><span><ArrowDown size={20} />Contract Receipts</span></div>
          <div className="trust-cashflow-pair">
            {[cashflow.holdings,cashflow.vanguard].map(node => <article key={node.title} className="trust-diagram-node trust-cashflow-card cash-llc-card"><span className="trust-role-icon"><Building2 size={23} aria-hidden="true" /></span><span className="trust-card-tag">{node.label}</span><h3>{node.title}</h3><p>{node.description}</p></article>)}
          </div>
          <div className="trust-cash-license"><span aria-hidden="true" className="cash-license-arrow">←</span><div><h3>{cashflow.licenseTitle}</h3><p>{cashflow.license}</p></div></div>
          <div className="trust-cashflow-pair cash-receipt-connectors" aria-hidden="true"><span><ArrowDown size={20} />Expenses, Taxes &amp; Reserves</span><span><ArrowDown size={20} />Expenses, Taxes &amp; Reserves</span></div>
          <div className="trust-cashflow-pair">
            {[cashflow.holdingsCosts,cashflow.vanguardCosts].map(node => <article key={node.title} className="trust-diagram-node trust-cashflow-card cash-profit-card"><span className="trust-card-tag">{node.label}</span><h3>{node.title}</h3><p>{node.description}</p></article>)}
          </div>
          <div className="trust-cash-edges" aria-hidden="true">
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">
              <defs><marker id="trust-cash-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6z" fill="currentColor" /></marker></defs>
              <path d="M250 0V96" /><path d="M750 0V14Q750 27 733 27H310Q284 27 284 50V96" /><path d="M750 0V96" />
            </svg>
            <span className="trust-edge-label trust-edge-holdings">{cashflow.holdingsDistribution}</span>
            <span className="trust-edge-label trust-edge-minority">{cashflow.minorityDistribution}</span>
            <span className="trust-edge-label trust-edge-veteran">{cashflow.veteranDistribution}</span>
          </div>
          <div className="trust-cashflow-pair cash-owner-recipients">
            <article className="trust-diagram-node trust-cashflow-card">
              <span className="trust-role-icon"><Landmark size={23} aria-hidden="true" /></span><span className="trust-card-tag">{cashflow.trust.label}</span><h3>{cashflow.trust.title}</h3>
              <div className="trust-equity-split"><div><strong>100%</strong><span>Holdings Distributable Profits</span></div><div><strong>49%</strong><span>Vanguard Distributable Profits</span></div></div><p>{cashflow.trust.description}</p>
            </article>
            <article className="trust-diagram-node trust-cashflow-card">
              <span className="trust-role-icon"><Users size={23} aria-hidden="true" /></span><span className="trust-card-tag">{cashflow.veteran.label}</span><h3>{cashflow.veteran.title}</h3>
              <div className="trust-equity-summary"><strong>51%</strong><span>Vanguard Distributable Profits</span></div><p>{cashflow.veteran.description}</p>
            </article>
          </div>
          <div className="trust-cash-trust-admin">
            <div className="trust-diagram-connector"><ArrowDown size={19} aria-hidden="true" /><span>Trust Receipts Only</span></div>
            <article className="trust-diagram-node trust-cashflow-card"><span className="trust-card-tag">{cashflow.administration.label}</span><h3>{cashflow.administration.title}</h3><p>{cashflow.administration.description}</p></article>
            <div className="trust-diagram-connector"><GitBranch size={22} aria-hidden="true" /><span>Lawful Beneficiary Allocations</span></div>
            <div className="trust-chart-role-grid">{cashflow.allocations.map(node=><article className="trust-diagram-node" key={node.title}><h3>{node.title}</h3><p>{node.description}</p></article>)}</div>
          </div>
          <p className="trust-small-note">{cashflow.disclaimer}</p>
        </div>
      </section>

      <section className="trust-section" aria-labelledby="trust-vanguard-title">
        <header className="trust-section-heading">
          <p className="trust-section-label">03 / Contracting</p>
          <h2 id="trust-vanguard-title">{vanguard.rolesTitle}</h2>
          <p>{vanguard.rolesIntro}</p>
        </header>
        <div className="trust-business-grid">
          {vanguard.roles.map((role, index) => <article className="trust-business-card" key={role.title}>
            <div className="trust-business-heading"><span className="trust-icon">{index === 0 ? <Landmark size={22} aria-hidden="true" /> : <Building2 size={22} aria-hidden="true" />}</span><div><span className="trust-card-tag">{role.label}</span><h3>{role.title}</h3></div></div>
            <p>{role.description}</p>
          </article>)}
        </div>
        <div className="trust-capabilities">
          <h3>{vanguard.capabilitiesTitle}</h3><p>{vanguard.capabilitiesIntro}</p>
          <ul>{vanguard.capabilities.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        <div className="trust-contract-flow">
          <h3>{vanguard.flowTitle}</h3><p>{vanguard.flowIntro}</p>
          <ol className="trust-flow">{vanguard.flow.map((step, index) => <li className="trust-flow-step" key={step.title}>
            <span className="trust-flow-number" aria-hidden="true">0{index + 1}</span>
            <div><h3>{step.title}</h3><p>{step.description}</p></div>
          </li>)}</ol>
          <p className="trust-contract-note">{vanguard.flowNote}</p>
        </div>
      </section>

      <section className="trust-section trust-license-section" aria-labelledby="trust-license-title">
        <header className="trust-section-heading trust-license-heading">
          <div className="trust-license-status"><FileText size={16} aria-hidden="true" />{license.status}</div>
          <h2 id="trust-license-title">{license.title}</h2><p>{license.intro}</p>
        </header>
        <div className="trust-license-parties">
          <article><span className="trust-card-tag">Proposed Licensor</span><h3>Somniel Holdings LLC</h3><p>Verified Software &amp; IP Rights</p></article>
          <div className="trust-license-parties-link" aria-label="Proposed nonexclusive commercial license"><span>Nonexclusive License</span><span aria-hidden="true">→</span></div>
          <article><span className="trust-card-tag">Proposed Licensee</span><h3>Somniel Vanguard LLC</h3><p>Independent Contracting &amp; Delivery</p></article>
        </div>
        <div className="trust-license-clauses">
          {license.clauses.map(clause=><details className="trust-license-clause" key={clause.title}>
            <summary><div><span>{clause.title}</span><small>{clause.summary}</small></div><ChevronDown size={20} aria-hidden="true" /></summary><p>{clause.text}</p>
          </details>)}
        </div>
        <section className="trust-license-schedule" aria-labelledby="trust-license-schedule-title">
          <header><h3 id="trust-license-schedule-title">{license.scheduleTitle}</h3><span className="trust-license-pill">Not Yet Agreed</span></header>
          <div>{license.schedule.map(item=><article key={item.title}><h4>{item.title}</h4><p>{item.description}</p></article>)}</div>
        </section>
        <section className="trust-license-checklist" aria-labelledby="trust-license-checklist-title">
          <h3 id="trust-license-checklist-title">{license.readinessTitle}</h3><p>{license.readinessIntro}</p>
          <ol>{license.readiness.map((item,index)=><li key={item}><span className="trust-license-check-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><p>{item}</p><span className="trust-license-pill">Open</span></li>)}</ol>
        </section>
        <div className="trust-license-sources"><h3>{license.referencesTitle}</h3><div>{license.references.map(ref=><a key={ref.href} href={ref.href} target="_blank" rel="noopener noreferrer"><span><strong>{ref.title}</strong><small>{ref.subtitle}</small></span><ArrowUpRight size={16} aria-hidden="true" /></a>)}</div></div>
        <p className="trust-license-notice">{license.notice}</p>
      </section>

      <section className="trust-section" aria-labelledby="trust-distribution-title">
        <header className="trust-section-heading">
          <p className="trust-section-label">04 / Distributions</p>
          <h2 id="trust-distribution-title">{trust.distributionTitle}</h2>
          <p>{trust.distributionIntro}</p>
        </header>
        <ol className="trust-flow">
          {trust.distribution.map((step, index) => <li className="trust-flow-step" key={step.title}>
            <span className="trust-flow-number" aria-hidden="true">0{index + 1}</span>
            <div><h3>{step.title}</h3><p>{step.description}</p></div>
          </li>)}
        </ol>
        <div className="trust-recipient-panel">
          <span className="trust-card-tag">{trust.recipientTitle}</span>
          <div className="trust-recipient-grid">
            {trust.recipients.map(item => <article className="trust-recipient" key={item.title}><h3>{item.title}</h3><p>{item.description}</p></article>)}
          </div>
        </div>
      </section>

      <section className="trust-section" aria-labelledby="trust-governance-title">
        <header className="trust-section-heading">
          <p className="trust-section-label">05 / Oversight</p>
          <h2 id="trust-governance-title">{trust.governanceTitle}</h2>
          <p>Explore the proposed safeguards and responsibilities. Select a topic to expand it.</p>
        </header>
        <div className="trust-accordions">
          {trust.governance.map((item, index) => <details key={item.title} className="trust-details">
            <summary><span className="trust-accordion-number">0{index + 1}</span><span>{item.title}</span><ChevronDown size={20} aria-hidden="true" /></summary>
            <p>{item.description}</p>
          </details>)}
        </div>
      </section>

      <section className="trust-section trust-procurement" aria-labelledby="trust-procurement-title">
        <header className="trust-section-heading">
          <p className="trust-section-label">06 / Procurement Readiness</p>
          <h2 id="trust-procurement-title">{vanguard.readinessTitle}</h2><p>{vanguard.readinessIntro}</p>
        </header>
        <ol className="trust-timeline trust-readiness">
          {vanguard.readiness.map((item, index) => <li className="trust-timeline-step" key={item.title}>
            <span className="trust-flow-number" aria-hidden="true">0{index + 1}</span><h3>{item.title}</h3><p>{item.description}</p>
          </li>)}
        </ol>
        <div className="trust-compliance">
          <h3>{vanguard.safeguardsTitle}</h3>
          <ul className="trust-review-grid">
            {vanguard.safeguards.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.description}</p></li>)}
          </ul>
        </div>
        <div className="trust-references trust-procurement-references">
          <h3>{vanguard.referencesTitle}</h3>
          <div>{vanguard.references.map(ref => <a key={ref.href} href={ref.href} target="_blank" rel="noopener noreferrer"><span><strong>{ref.title}</strong><small>{ref.subtitle}</small></span><ArrowUpRight size={16} aria-hidden="true" /></a>)}</div>
        </div>
      </section>

      <section className="trust-review" aria-labelledby="trust-review-title">
        <header className="trust-section-heading">
          <span className="trust-review-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
          <p className="trust-section-label">07 / Before Implementation</p>
          <h2 id="trust-review-title">{trust.reviewTitle}</h2><p>{trust.reviewIntro}</p>
        </header>
        <ul className="trust-review-grid">
          {trust.review.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.description}</p></li>)}
        </ul>
        <div className="trust-references">
          <h3>{trust.referencesTitle}</h3>
          <div>
            {trust.references.map(ref => <a key={ref.href} href={ref.href} target="_blank" rel="noopener noreferrer"><span><strong>{ref.title}</strong><small>{ref.subtitle}</small></span><ArrowUpRight size={16} aria-hidden="true" /></a>)}
          </div>
        </div>
      </section>

      <section className="trust-section trust-document-center" aria-labelledby="trust-document-center-title">
        <header className="trust-section-heading">
          <span className="trust-license-status"><FileText size={16} aria-hidden="true" />{documentCenter.status}</span>
          <h2 id="trust-document-center-title">{documentCenter.title}</h2><p>{documentCenter.intro}</p>
        </header>
        <div className="trust-document-summary">
          <div><strong>{trustDocuments.length}</strong><span>Individual Drafts</span></div>
          <div><strong>{documentCenter.groups.length}</strong><span>Document Categories</span></div>
          <div><strong>{documentCenter.references.length}</strong><span>Official Sources</span></div>
        </div>
        <div className="trust-document-packet"><div><h3>Complete Proposed Legal Draft Packet</h3><p>Indexed, print-friendly collection of all public templates. Final private versions require professional review.</p></div><div>
          <a className="trust-document-primary" href={import.meta.env.BASE_URL+'trust/documents/complete-packet.html'} download>Download Complete Packet</a>
          <a className="trust-document-link" href={import.meta.env.BASE_URL+'trust/documents/complete-packet.html'} target="_blank" rel="noopener noreferrer">Open Print-Friendly Packet <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div></div>
        <div className="trust-document-groups">
          {documentCenter.groups.map(group=><details className="trust-document-group" key={group.title}>
            <summary><span>{group.title}</span><span className="trust-document-count">{group.documents.length} Drafts</span><ChevronDown size={19} aria-hidden="true" /></summary>
            <div className="trust-document-items">{group.documents.map(doc=><details className="trust-document-item" key={doc.id}>
              <summary><div><span>{doc.title}</span><small>{doc.kind} · Public Draft</small></div><ChevronDown size={16} aria-hidden="true" /></summary>
              <div className="trust-document-body">{doc.clauses.map((clause,index)=><p key={index}>{clause}</p>)}
                <div className="trust-document-actions">
                  <a className="trust-document-link" href={import.meta.env.BASE_URL+'trust/documents/'+doc.id+'.html'} target="_blank" rel="noopener noreferrer">Open Print-Friendly Draft <ArrowUpRight size={14} aria-hidden="true" /></a>
                  <a className="trust-document-primary" href={import.meta.env.BASE_URL+'trust/documents/'+doc.id+'.html'} download>Download Draft</a>
                </div>
              </div>
            </details>)}</div>
          </details>)}
        </div>
        <div className="trust-document-official"><h3>Official Agency Forms &amp; Sources</h3><p>Use actual official forms and portals only when applicable. The editable working drafts above are not agency forms.</p><div>
          {documentCenter.references.map(ref=><a key={ref.href} href={ref.href} target="_blank" rel="noopener noreferrer"><span>{ref.title}</span><ArrowUpRight size={15} aria-hidden="true" /></a>)}
        </div></div>
        <p className="trust-license-notice">{documentCenter.notice}</p>
      </section>

      <div className="trust-closing">
        <span className="trust-closing-star" aria-hidden="true">✦</span>
        <p>{trust.closing}</p>
      </div>
      <aside className="trust-notice" aria-label="About this overview">{trust.notice}</aside>
    </div>
  );
};

export default Trust;
