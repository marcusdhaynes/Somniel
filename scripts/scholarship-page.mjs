import {applicationHTML,applicationCSS,initializeApplication,cycleConfigHTML} from './scholarship-application.mjs';
// Standalone, closed-cycle public information and local-only draft worksheet.
export const scholarshipPage = (base, icon, alternateIcon, embedded=false) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'self'; form-action 'none'; base-uri 'none'">
<title>Scholarship | Somniel</title><link rel="canonical" href="https://somniel.com/scholarship/">
<meta name="description" content="Proposed international educational support program. Applications are not yet open.">
<style>
*{box-sizing:border-box}html{color-scheme:dark;scroll-behavior:smooth}body{margin:0;background:#11141d;color:#f7f1e7;font:16px/1.6 system-ui,sans-serif}main,nav{max-width:1080px;margin:auto;padding:18px clamp(16px,4vw,48px)}nav{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:14px;border-bottom:1px solid #ad95674c}a{color:#f1ce94;text-underline-offset:3px}header{margin:25px 0 22px;padding:clamp(22px,5vw,48px);border:1px solid #ac8c59;background:radial-gradient(ellipse at top right,#caa56d25,transparent 58%),#1a1e29;border-radius:26px;display:grid;grid-template-columns:1fr auto;gap:24px;align-items:center}header img{width:clamp(80px,18vw,156px);height:auto}.eyebrow,.tag{color:#edc78a;font-weight:700;font-size:12px;letter-spacing:.1em}.tag{display:inline-block;border:1px solid #d5b278;padding:5px 10px;border-radius:999px}h1,h2,h3{font-family:Georgia,serif;line-height:1.2;overflow-wrap:anywhere}h1{font-size:clamp(30px,5vw,54px);margin:.35em 0}h2{font-size:clamp(24px,3vw,34px);margin:0 0 12px}h3{font-size:20px;margin:0 0 8px}p{margin:.5em 0 1em;color:#dbdce1}section{margin:24px 0;padding:clamp(16px,3vw,28px);background:#191e29;border:1px solid #aa93634a;border-radius:20px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:12px}.card,details{padding:16px;border:1px solid #bc9d6450;background:#10131c;border-radius:14px;min-width:0}details{margin:8px 0}summary{font-weight:700;cursor:pointer;color:#f6d7a6}ul,ol{padding-left:23px}li{margin:.4em 0}.notice{border-left:4px solid #e5b86c;padding:12px 16px;background:#2a251c;border-radius:8px}.steps{counter-reset:n}.steps article{counter-increment:n}.steps h3:before{content:counter(n,decimal-leading-zero) ' · ';color:#e8c48c}label{display:block;margin:10px 0;color:#f7f1e7;font-weight:650}input,textarea,select{display:block;width:100%;font:inherit;color:#fff8ec;background:#0d1017;border:1px solid #93825f;border-radius:9px;padding:10px;margin:5px 0 8px}textarea{min-height:110px;resize:vertical}input[type=checkbox]{display:inline;width:auto;margin-right:8px}button{font:inherit;font-weight:700;border:1px solid #d9b77f;color:#18140f;background:#e8c48c;border-radius:10px;padding:10px 14px;cursor:pointer;min-height:44px}button.secondary{background:transparent;color:#f4d8a9}button:focus-visible,a:focus-visible,summary:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #ffdc9e;outline-offset:3px}.actions{display:flex;flex-wrap:wrap;gap:8px}.score{font-size:27px;color:#e8c48c;font-weight:800}.small{font-size:13px;color:#c8cad1}footer{padding:20px;color:#c8cad1;text-align:center}@media(max-width:520px){header{grid-template-columns:1fr}header img{grid-row:1;width:85px}main,nav{padding:14px}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}@media print{#worksheet{display:none}#print-draft{display:block!important;white-space:pre-wrap;overflow-wrap:anywhere;}html{color-scheme:light}body,section,.card,details,header,.notice{color:#111;background:white;border-color:#aaa}p,.small,.tag,.eyebrow,.score,summary,a{color:#222}input,textarea,select{color:#111;background:white;border-color:#aaa}nav,.actions,footer{display:none}main{max-width:none;padding:0}section{break-inside:auto}.card{break-inside:avoid}textarea{height:auto;min-height:120px}}
${embedded?'body{background:transparent}main{max-width:none;width:100%;margin:0;padding:0}header{margin:0 0 22px}footer,nav{display:none}section{padding:clamp(12px,2.4vw,28px)}.notice{padding:14px}header{padding:clamp(14px,3vw,42px)}button{overflow-wrap:anywhere}input,textarea,select{min-width:0}form{min-width:0}@media(max-width:340px){section{padding:11px}.card{padding:11px}h1{font-size:29px}h2{font-size:23px}header{padding:14px}header img{width:68px}}':''}
${applicationCSS}

/* One spacing rhythm across every visible Scholarship surface. Structural
   wrappers stay unpadded so nesting does not multiply the gutter. */
@media screen{
  :root{--space:16px;scrollbar-width:none;scrollbar-gutter:auto}
  *{scrollbar-width:none}
  *::-webkit-scrollbar{display:none;width:0;height:0}
  body{font:15px/1.45 system-ui,sans-serif;overflow-wrap:anywhere}
  main,nav{padding:var(--space);gap:var(--space)}
  main{display:grid;gap:var(--space)}
  main>*,section,.card,details{margin:0}
  header,section,.card,details,.notice,.budget-summary,.verification-checklist{padding:var(--space);border-radius:9px}
  header{gap:var(--space);grid-template-columns:minmax(0,1fr) auto;align-items:start}
  header img{width:clamp(56px,9vw,100px)}
  h1{font-size:clamp(26px,3.5vw,40px);margin:var(--space) 0}
  h2{font-size:clamp(21px,2.3vw,28px);margin:0 0 var(--space)}
  h3{font-size:18px;margin:0 0 var(--space)}
  p{margin:var(--space) 0}
  p:last-child{margin-bottom:0}
  ul,ol{padding:var(--space);margin:0;list-style-position:inside}
  li{margin:0 0 4px}
  li:last-child{margin-bottom:0}
  .tag{padding:var(--space);border-radius:9px}
  .grid{gap:var(--space);grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}
  section>details,.accordion-body>details,.application-step,.budget-summary,.verification-checklist{margin-top:var(--space)}
  .accordion-section,.top-accordion{padding:var(--space)}
  .top-accordion{margin:0;border:0;background:transparent;padding:0}
  .top-accordion>summary{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space);padding:0;min-height:44px}
  .top-accordion>summary h2{margin:0}
  .top-accordion>summary::after{position:static;margin-left:auto;font-size:22px;line-height:1}
  .accordion-hint{font-size:12px}
  .accordion-body{margin:var(--space) 0 0}
  .application-step,.picker{padding:0}
  .application-step>summary,.step-content,.picker>summary,.picker-body{padding:var(--space);gap:var(--space)}
  summary{min-height:44px;align-content:center;line-height:1.3}
  summary:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible,button:focus-visible,a:focus-visible{outline-offset:1px}
  .step-counter{width:28px;height:28px}
  label,.selector-field{margin:0 0 var(--space);padding:0;min-width:0}
  .grid>label,.grid>.selector-field{margin:0}
  input,textarea,select{padding:var(--space);margin:4px 0 0;min-height:44px;min-width:0}
  input[type=checkbox]{min-height:0;width:18px;height:18px;margin:3px 0 0}
  textarea{min-height:84px}
  button,.picker-list button,.segmented button,.manual{padding:var(--space);min-height:44px}
  .picker{margin:4px 0 0}.picker-body label{margin-bottom:var(--space)}
  .picker-controls,.segmented,.picker-list,.budget-summary,.actions,.confirmation{gap:var(--space)}
  .segmented{margin:0 0 var(--space)}
  .picker-list{max-height:260px;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:none}
  .picker-list details{padding:var(--space);margin:0}
  .picker-list details>summary{padding:var(--space);min-height:44px}
  .manual,#institution-more{margin-top:var(--space)}
  .money-input{margin:4px 0 0;padding:0}
  .money-input>span,.money-input input{padding:var(--space);margin:0}
  .verification-checklist h3{margin:0 0 var(--space)}
  .score{font-size:23px}
  footer{padding:var(--space)}
  @media(max-width:520px){header{grid-template-columns:minmax(0,1fr) auto}header img{grid-row:auto;width:56px}header h3{font-size:16px}h1{font-size:26px}h2{font-size:21px}.top-accordion>summary{display:grid;grid-template-columns:minmax(0,1fr) auto}.top-accordion>summary h2{grid-column:1}.top-accordion>summary .accordion-hint{grid-column:1}.top-accordion>summary::after{grid-column:2;grid-row:1 / span 2}.confirmation{font-size:14px}.grid{grid-template-columns:minmax(0,1fr)}}
  ${embedded?'main{padding:0;margin:0}header{margin:0}':''}
}

/* Applicant rows use a distinct, compact control rhythm. The approved
   sixteen-pixel panel insets and page width stay untouched. */
@media screen{
 #worksheet{--field-height:36px;--field-inset:8px;--field-label-height:18px}
 #worksheet .field-grid{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--space)}
 #worksheet .field-row{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:4px;min-width:0;margin:0;padding:0}
 #worksheet .field-label{display:block;min-width:0;height:var(--field-label-height);line-height:var(--field-label-height);font-size:13px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f7f1e7}
 #worksheet input:not([type=checkbox],[type=hidden]),#worksheet select{height:var(--field-height);min-height:var(--field-height);padding:var(--field-inset);line-height:18px;font-size:14px;margin:4px 0 0;min-width:0;max-width:100%;white-space:nowrap;text-overflow:ellipsis}
 #worksheet .field-row>input:not([type=hidden]),#worksheet .field-row>select,#worksheet .field-row>.picker,#worksheet .field-row>.money-input{margin:0}
 #worksheet .field-row>select{display:block;overflow:hidden}
 #worksheet .picker{position:relative;min-width:0;margin:0;border-radius:9px;overflow:visible}
 #worksheet .picker>summary{display:flex;align-items:center;justify-content:space-between;gap:4px;height:calc(var(--field-height) - 2px);min-height:calc(var(--field-height) - 2px);padding:var(--field-inset);line-height:18px;font-size:14px;white-space:nowrap;overflow:hidden}
 #worksheet .picker>summary>span:first-child{display:block;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #worksheet .picker>summary>span:last-child{flex:none}
 #worksheet .picker[open]{z-index:40}
 #worksheet .picker-body{position:absolute;z-index:41;top:calc(100% + 4px);left:var(--picker-left,0px);right:auto;width:var(--picker-width,100%);max-width:none;max-height:var(--picker-max-height,340px);padding:var(--space);border:1px solid #b59a69;border-radius:9px;background:#10141d;box-shadow:0 14px 42px #0009;overflow-y:auto;overflow-x:hidden;overscroll-behavior:auto;scrollbar-width:none}
 #worksheet .picker[data-picker-placement=above]>.picker-body{top:auto;bottom:calc(100% + 4px)}
 #worksheet .picker-body .picker-controls{gap:8px}
 #worksheet .picker-body label{margin:0 0 8px}
 #worksheet .picker-body .segmented{gap:4px;margin:0 0 8px}
 #worksheet .picker-body .segmented button{min-height:36px;padding:var(--field-inset)}
 #worksheet .picker-list{min-height:72px;max-height:236px;gap:4px;overflow-y:auto;overflow-x:hidden}
 #worksheet .picker-list button{display:flex;align-items:center;justify-content:space-between;min-height:36px;padding:var(--field-inset);gap:8px;white-space:nowrap;overflow:hidden}
 #worksheet .picker-option-name{display:block;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}
 #worksheet .picker-list button small{display:block;flex:0 1 auto;max-width:45%;min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 #worksheet .picker-list details{padding:8px;margin:0}
 #worksheet .picker-list details>summary{min-height:34px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:8px}
 #worksheet .picker-full-value{margin:0 0 8px;font-size:12px;line-height:1.35;overflow-wrap:anywhere;color:#e8c48c}
 #worksheet .picker-body .manual,#worksheet #institution-more{margin-top:8px;padding:var(--field-inset);min-height:36px}
 #worksheet .money-input{height:var(--field-height);min-height:var(--field-height);margin:0;grid-template-columns:auto minmax(0,1fr);overflow:hidden}
 #worksheet .money-input>span{height:calc(var(--field-height) - 2px);padding:var(--field-inset);display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:18px;min-width:0;font-size:13px}
 #worksheet .money-input input{height:calc(var(--field-height) - 2px);min-height:calc(var(--field-height) - 2px);padding:var(--field-inset);margin:0;border:0;min-width:0;text-align:right}
 #worksheet .field-row .picker-full-value[hidden]{display:none!important}
 /* Normal storage-status changes must not shift an open dropdown or neighboring fields. */
 #draft-storage-status{min-block-size:2lh}
 @media(max-width:419px){#draft-storage-status{min-block-size:4lh}}
 @media(min-width:650px){#draft-storage-status{min-block-size:1lh}}
 @media(min-width:420px){#worksheet .field-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(min-width:650px){#worksheet .field-grid{grid-template-columns:repeat(3,minmax(0,1fr))}#worksheet>.application-step:nth-of-type(4) .field-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(min-width:1050px){#worksheet>.application-step:nth-of-type(1) .field-grid,#worksheet>.application-step:nth-of-type(2) .field-grid{grid-template-columns:repeat(5,minmax(0,1fr))}
 #worksheet>.application-step:nth-of-type(2) .field-grid>.field-row:last-child{grid-column:1/-1}
 #worksheet>.application-step:nth-of-type(3) .field-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
 #worksheet>.application-step:nth-of-type(4) .field-grid,#worksheet>.application-step:nth-of-type(6) .field-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
}
</style></head><body>
<nav aria-label="Breadcrumb"><a href="${base}">Somniel</a><a href="${base}projects/">Projects</a><a href="${base}trust/">The Trust</a><span>International Scholarships</span></nav>
<main><header><div><span class="eyebrow">Somniel Humanitarian · Proposed Initiative</span><h1>Scholarship</h1><h3>Somniel International Scholarships</h3><p>Education without unnecessary barriers. A proposed privately funded program supporting access to recognized education for promising learners facing financial obstacles.</p><span class="tag">Applications Not Yet Open</span></div><img id="scholarship-art" alt="" src="${icon}" data-alternate="${alternateIcon}"></header>
<div class="notice"><strong>Planning Stage — No Awards or Applications Yet</strong><p>The scholarship program is in development. The application document and selection framework are available for preparation; applications, donations and fees are not accepted. Funding, award amounts, dates and eligible countries will be confirmed before a cycle opens.</p></div>
<section id="mission"><h2>Mission &amp; Scope</h2><div class="grid"><article class="card"><h3>Access</h3><p>Reduce documented financial barriers to lawful enrollment at recognized institutions, with tuition and approved educational expenses prioritized.</p></article><article class="card"><h3>Opportunity</h3><p>Consider academic readiness, achievement in context, motivation, and potential contribution to community. No employment, services, purchases, or promotional obligation.</p></article><article class="card"><h3>Accountability</h3><p>Publish objective criteria before each funded cycle; independently review, verify, document, and audit decisions. Treat every eligible applicant consistently.</p></article></div><p>Initial proposed eligibility: adults aged 18 or older, lawful study at an eligible recognized institution, demonstrated educational need, and complete application. Eligible countries and programs must be established before opening, based on lawful payment and regulatory feasibility, not protected characteristics. Accessibility accommodations and equivalent local grading systems should be accepted.</p></section>
<section id="selection"><h2>Proposed Selection Framework</h2><p>Illustrative scoring model for founder approval before applications open; criteria and weights cannot change mid-cycle. Two impartial reviewers score independently. Score each category from 0 to its maximum using documented evidence; a third reviewer resolves material score differences.</p><div class="grid">
<article class="card"><span class="score">30</span><h3>Financial Need</h3><p>Documented gap between realistic education costs and available lawful resources; context and hardship, without unnecessary sensitive records.</p></article>
<article class="card"><span class="score">25</span><h3>Academic Readiness</h3><p>Prior results, recognized equivalents, progress, or other reliable evidence of ability to complete the program.</p></article>
<article class="card"><span class="score">25</span><h3>Purpose &amp; Study Plan</h3><p>Clear motivation, practical educational plan, realistic goals, and thoughtful explanation of how the award would help.</p></article>
<article class="card"><span class="score">10</span><h3>Achievement &amp; Contribution</h3><p>Impact, initiative, persistence, or community contribution in context, without requiring unpaid services.</p></article>
<article class="card"><span class="score">10</span><h3>Independent Recommendation</h3><p>Specific, credible assessment of readiness and character from a teacher, advisor, or other independent reference.</p></article></div>
<details><summary>Mandatory Eligibility Gates &amp; Evidence Rules</summary><ol><li>Complete the application and initial adult eligibility declaration by the approved deadline; publish a fair correction period and recognized equivalent-evidence process.</li><li>Confirm lawful intended study at a recognized institution and eligible program. Confirm admission or documented conditional status before any disbursement. Verify institution recognition through competent national authority or reputable recognition resources; directory listing alone proves neither recognition nor admission.</li><li>Independently verify program cost, documented financial gap, requested expenses and other aid. Requests may not exceed the confirmed unmet eligible need or published award cap. Evaluate local grading systems consistently using documented context.</li><li>Require independent review, conflict disclosure and recusal, no insider preference, truthful records, lawful payment and recipient eligibility. Material fraud, intentional concealment, duplicate ineligible awards or unrepaired failure to meet published conditions may disqualify only with documented evidence, notice and a fair opportunity to correct or appeal.</li><li>Confirm applicable sanctions, local education, payment, tax and privacy requirements before funding; no adverse decision based on protected characteristics, nationality as proxy, or directory absence alone. No automated final decisions.</li></ol></details><p><strong>Proposed Threshold:</strong> Eligibility pass and at least 65/100 after independent review; ranking and awards remain subject to approved funding. Award ties resolve by need score, then readiness, then an independently documented random draw. Conflicts require recusal; no preferential selection for family, employees, or insiders. Applicant may request correction of factual or procedural mistakes within a published appeal window via independent review, not change criteria after the deadline.</p>
<div class="grid steps"><article class="card"><h3>Eligibility Screen</h3><p>Check age, program, country and complete materials.</p></article><article class="card"><h3>Blind Review</h3><p>Remove unnecessary identity information; score consistently.</p></article><article class="card"><h3>Verification</h3><p>Confirm enrollment, costs, references and lawful disbursement using secure channels.</p></article><article class="card"><h3>Decision &amp; Appeal</h3><p>Record rationale; notify applicants privately with correction/appeal process.</p></article></div>
</section>

${applicationHTML}
<section id="founder"><details class="top-accordion"><summary><h2>Program Administration</h2><span class="accordion-hint">Founder Launch Checklist &amp; Program Documents</span></summary><div class="accordion-body"><p>Complete every gate before opening a cycle. These are proposed prerequisites, not completed approvals.</p>
<ol><li>Choose lawful structure: personally funded gifts, a suitable fiscal sponsor, or a separately formed charitable entity. Do not represent tax deductibility or an exempt foundation before confirmation.</li><li>Approve funding source, available budget, award limits, eligible countries and recognized institutions, rubric, deadlines, permitted costs, and reserve for installments.</li><li>Obtain independent legal/CPA review of domestic and cross-border gifts, taxes, sanctions, payment/recipient rules, consent and local privacy law. Tuition gift exclusion is conditional and generally requires payment directly to a qualifying institution; other expenses may differ.</li><li>If operating as a U.S. private foundation subject to IRC §4945(g), obtain IRS advance approval of individual grant procedures before awards. Consider Form 1023 Schedule H if relevant.</li><li>Appoint independent selection committee, conflict recusals, dual payment approval, and segregation of records. Publish objective rules and accessibility accommodations.</li><li>Set country/institution verification, lawful sanctions screening, secure transfer channels, fraud response, privacy notice, data-minimization and retention schedule; provision secure application system only after review.</li><li>Approve award agreement, disbursement and follow-up rules, audit records, appeal and closure process. Confirm funds and operational readiness in writing before announcing applications.</li></ol>
${cycleConfigHTML}<details><summary>Reusable Program Charter</summary><p><strong>Draft:</strong> Purpose: improve access to lawful recognized education. Funding authority: [approved donor/entity]. No awards until committed legal funding is confirmed. Privately funded international education support is portable only where qualifying education, institution acceptance and cross-border payment are lawful. No universal admission, award or recognition promise. Cycle: [approved dates]. Approved total budget/currency: [amount]. Maximum individual award: [amount and currency]. Number or range of awards: [count]. Eligible expense categories: [criteria]. Eligible destinations/institutions: [legal and recognition review]. Selection threshold, weights and tie-breaks: [approved published version]. Reserve and installment schedule: [approved allocation]. Independent committee: [private appointment record]. No private benefit or compensation in exchange for an award. Amendments require documented approval before a new cycle; current applicants retain published rules.</p></details>
<details><summary>Reviewer Scorecard &amp; Conflict Declaration</summary><p>Applicant reference: [coded ID]. Eligibility: pass/fail and reason. Need [0–30]; readiness [0–25]; plan [0–25]; achievement [0–10]; recommendation [0–10]. Record evidence and total, conflicts disclosed, recusal if applicable. Second reviewer independently scores. Resolve differing scores by recorded third-review decision. Signature/date [private record].</p></details>
<details><summary>Award Agreement &amp; Installment Schedule</summary><p>Subject to written approval, award amount/currency: [ ], approved institution/program: [ ], eligible expenses: [ ], disbursement dates/conditions: [ ]. Prefer direct institution payment where practicable and lawful. Subsequent installments depend on documented continued eligibility and agreed progress; no employment or services required. Report material enrollment changes. If fraud, ineligibility, misapplication or legal restrictions arise, suspend and provide notice and a fair opportunity to respond; recover only where lawful under the finalized agreement. No penalty for circumstances beyond the recipient's control unless lawful agreed terms require otherwise.</p></details>
<details><summary>Verification &amp; Privacy Protocol</summary><p>Collect minimal records only after lawful applications open; verify admission, transcripts or equivalent, institution/payment details, references and eligibility through consented official channels. Do not request passwords, identity scans, bank credentials or unrelated sensitive data at initial screening. Restrict staff access, encrypt stored records, log access, set defined retention/deletion windows, provide data rights and incident handling. Sanctions/recipient checks must be lawful and proportionate; do not make assumptions based on nationality alone.</p></details>
<details><summary>Appeals, Revocation &amp; Audit Log</summary><p>Record application ID, rule version, score and supporting evidence, conflicts, verification outcome, decision, notice date, deadline for factual/procedural appeal, independent appeal outcome, payment approval and installments, final reconciliation, and record deletion due date. Preserve audit evidence according to applicable law; never publish applicants' names or documents without appropriate permission.</p></details>
</div></details></section>
<section><details class="top-accordion"><summary><h2>Official Guidance</h2><span class="accordion-hint">Official Sources &amp; International Compliance</span></summary><div class="accordion-body"><ul><li><a href="https://www.irs.gov/charities-non-profits/private-foundations/advance-approval-of-grant-making-procedures" target="_blank" rel="noopener noreferrer">IRS Advance Approval of Grant Procedures</a></li><li><a href="https://www.irs.gov/charities-non-profits/irc-section-4945g-individual-grants" target="_blank" rel="noopener noreferrer">IRS IRC Section 4945(g)</a></li><li><a href="https://www.irs.gov/instructions/i709" target="_blank" rel="noopener noreferrer">IRS Form 709 Instructions</a></li><li><a href="https://ofac.treasury.gov/" target="_blank" rel="noopener noreferrer">U.S. Treasury OFAC</a></li><li><a href="https://unstats.un.org/unsd/methodology/m49/overview/" target="_blank" rel="noopener noreferrer">UN M49 Country and Territory Classification</a></li><li><a href="https://ror.readme.io/docs/data-dump" target="_blank" rel="noopener noreferrer">Research Organization Registry (ROR) Data Directory</a></li><li><a href="https://ror.org/about/terms/" target="_blank" rel="noopener noreferrer">ROR Open Data Terms (CC0)</a></li><li><a href="https://whed.net/About.html" target="_blank" rel="noopener noreferrer">World Higher Education Database (Recognition Reference)</a></li><li><a href="https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html" target="_blank" rel="noopener noreferrer">SIX ISO 4217 Currency Codes</a></li><li><a href="https://www.ftc.gov/business-guidance/resources/protecting-personal-information-guide-business" target="_blank" rel="noopener noreferrer">FTC Data Security Guidance</a></li></ul><p>Country-specific requirements must be confirmed by qualified advisers before launch. This overview is not a binding award agreement or legal advice.</p></div></details></section>
</main><footer>Somniel Humanitarian · Proposed Public Overview</footer>
<script>
if(${embedded}){const main=document.querySelector('main');const resize=()=>parent.postMessage({type:'somniel-scholarship-height',height:Math.ceil(main.getBoundingClientRect().bottom+window.scrollY+4)},'*');new ResizeObserver(resize).observe(main);addEventListener('load',resize);resize();}
try{if(localStorage.getItem('somniel-icon-style')==='stitched'){const img=document.getElementById('scholarship-art');img.src=img.dataset.alternate;}}catch{};
(${initializeApplication.toString()})(${JSON.stringify(base)});
</script></body></html>`;
