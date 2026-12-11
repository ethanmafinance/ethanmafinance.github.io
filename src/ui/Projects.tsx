// Transaction and equity research projects with their deck and model. Files live in public/projects/.
// A project is listed only once its files are added (Doximity waits on its deck and model).
const BASE = import.meta.env.BASE_URL;

type Project = {
  id: string; kind: string; date: string; title: string; summary: string;
  stats: [string, string, string][]; // label, value, sub
  built: string; note: string;
  files: { label: string; href: string; primary?: boolean }[];
};

export const PROJECTS: Project[] = [
  {
    id: 'ctpv', kind: 'M&A pitch book', date: 'Dec 2026',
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
