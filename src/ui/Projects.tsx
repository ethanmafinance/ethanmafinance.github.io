// Transaction and equity research projects with their deck and model. Files live in public/projects/.
const BASE = import.meta.env.BASE_URL;

type Project = {
  headline: [string, string]; // dashboard widget: value, label
  id: string; kind: string; date: string; title: string; summary: string;
  stats: [string, string, string][]; // label, value, sub
  built: string; note: string;
  files: { label: string; href: string; primary?: boolean }[];
};

export const PROJECTS: Project[] = [
  {
    id: 'ctpv', kind: 'M&A pitch book', date: 'Dec 2026', headline: ['$28.60', 'per share bid, $2.16B EV'],
    title: 'Canadian Tire: proposed acquisition of Pet Valu',
    summary: 'Buy-side recommendation for Canadian Tire to acquire Pet Valu, Canada\'s #1 pet specialty retailer with 863 stores, in a friendly plan of arrangement, with a walk-away price and an 80% cash / 20% share financing mix.',
    stats: [
      ['Offer', '$28.60', '24.9% premium to $22.90 unaffected'],
      ['Enterprise value', '$2.16B', '12.3x FY2025A EBITDA (after rent)'],
      ['Standalone DCF', '$29.11', 'per share, exit multiple and Gordon growth at 50/50'],
      ['Synergies', '$42M', 'run-rate EBITDA, $547M PV net of costs and tax'],
      ['EPS impact', 'Accretive', 'in FY2027E, rising to 2.7% in FY2028E'],
      ['Breakeven bid', '$37.38', 'DCF plus 100% of synergies'],
    ],
    built: 'Integrated three-statement model for Pet Valu, WACC build, DCF with sensitivities, synergy schedule, trading comps with an IFRS 16 lease adjustment and margin regression, precedent premiums, bid range, sources and uses, pro forma accretion and credit, and IRR.',
    note: 'Course project (AFM 477). Market data as of December 4, 2026. The model keeps its live formulas; raw data exports were removed and their linked figures kept as values.',
    files: [
      { label: 'View pitch book (PDF, 31 slides)', href: `${BASE}projects/canadian-tire-pet-valu-pitch-book.pdf`, primary: true },
      { label: 'Download Excel model', href: `${BASE}projects/canadian-tire-pet-valu-model.xlsx` },
    ],
  },
  {
    id: 'docs', kind: 'Equity research pitch', date: 'Nov 2026', headline: ['Sell', 'US$27.64 target, 17% downside'],
    title: 'Doximity (NYSE: DOCS): sell',
    summary: 'Sell recommendation pitched at the FARMSA Fall 2026 Stock Pitch Competition with a teammate. Doximity\'s AI costs rose $7M year over year against $6M of total revenue growth, and net revenue retention posted its fourth straight decline.',
    stats: [
      ['12-month target', 'US$27.64', '17% downside to the US$33.34 close'],
      ['Rating', 'Sell', 'market data as of November 13, 2026'],
      ['DCF, terminal growth', '$30.45', '35% weight'],
      ['DCF, exit multiple', '$27.79', '35% weight'],
      ['Comps, EV/EBITDA', '$24.18', '30% weight'],
      ['Stress test', '93 of 100', 'scenarios value DOCS below its share price'],
    ],
    built: 'Revenue and operating model with a stock-based compensation breakdown, WACC with a regression beta, DCF on terminal growth and exit multiple, calendarized trading comps, an AI cost and revenue analysis, bear, base and bull scenarios, sensitivity tables and a football field.',
    note: 'Team pitch, FARMSA Fall 2026 Stock Pitch Competition. The model keeps its live formulas; raw data exports and data-provider functions were removed and their figures kept as values.',
    files: [
      { label: 'View pitch deck (PDF, 12 slides)', href: `${BASE}projects/doximity-sell-pitch.pdf`, primary: true },
      { label: 'Download Excel model', href: `${BASE}projects/doximity-model.xlsx` },
    ],
  },
];

export function ProjectCards() {
  return (
    <div className="projects">
      {PROJECTS.map(p => (
        <article key={p.id} className="card project-card">
          <div className="project-head">
            <span className="eyebrow-dark">{p.kind}</span>
            <span className="note">{p.date}</span>
          </div>
          <h2 className="project-title">{p.title}</h2>
          <p className="project-summary">{p.summary}</p>
          <div className="kpis">
            {p.stats.map(([l, v, s], i) => (
              <div key={l} className={`card kpi${i === 0 ? ' lead' : ''}`}>
                <div className="label">{l}</div><div className="value">{v}</div><div className="sub">{s}</div>
              </div>
            ))}
          </div>
          <p className="project-built"><strong>What the model covers.</strong> {p.built}</p>
          <div className="project-files">
            {p.files.map(f => <a key={f.href} className={`btn${f.primary ? ' primary' : ''}`} href={f.href} target="_blank" rel="noopener">{f.label}</a>)}
          </div>
          <p className="note">{p.note}</p>
        </article>
      ))}
    </div>
  );
}

// Dashboard widget: the projects up front, each with its headline number and direct links to the deck and model.
export function ProjectsWidget() {
  return (
    <section className="glass projects-widget">
      <div className="pw-head">
        <div>
          <span className="eyebrow-dark">Ethan's Projects</span>
          <strong className="prime-title">Pitch books and models</strong>
          <span className="prime-text">Full decks and Excel models for an M&A pitch and an equity research pitch, plus the valuation cases built on this platform.</span>
        </div>
        <a className="btn primary pw-cta" href="#/projects">See all projects</a>
      </div>
      <div className="pw-grid">
        {PROJECTS.map(p => (
          <div key={p.id} className="card pw-item">
            <span className="note">{p.kind} · {p.date}</span>
            <a className="pw-title" href="#/projects">{p.title}</a>
            <div className="pw-stat"><span className="value">{p.headline[0]}</span><span className="sub">{p.headline[1]}</span></div>
            <div className="pw-links">{p.files.map(f => <a key={f.href} href={f.href} target="_blank" rel="noopener">{f.label.startsWith('View') ? 'Deck (PDF)' : 'Model (Excel)'}</a>)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
