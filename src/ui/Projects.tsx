// Ethan's Projects: each pitch in a few plain sentences, its key numbers, and the deck and model downloads.
const BASE = import.meta.env.BASE_URL;

type Project = {
  id: string; kind: string; date: string; title: string;
  headline: [string, string]; // dashboard widget: value, label
  pitch: string[];            // the thesis, 1 or 2 sentences
  model: string[];            // what the model does, 1 or 2 sentences
  stats: [string, string, string][]; // label, value, sub (3 or 4 key numbers)
  deck: string; xlsx: string;
};

export const PROJECTS: Project[] = [
  {
    id: 'ctpv', kind: 'M&A pitch book · personal project', date: 'Dec 2026', headline: ['$28.60', 'per share bid, $2.16B EV'],
    title: 'Canadian Tire: proposed acquisition of Pet Valu',
    pitch: [
      'Canadian Tire should buy Pet Valu, Canada\'s #1 pet specialty retailer, in a friendly $2.16B deal at $28.60 per share.',
      'Owning Pet Valu gives Canadian Tire a recurring, high-margin pet category and $42M a year of synergies, and the deal adds to earnings in its first year.',
    ],
    model: [
      'A full forecast of Pet Valu\'s three financial statements feeds a DCF, comparable companies and past takeover premiums to set the bid.',
      'It then tests how the deal is paid for (80% cash, 20% shares) and how it changes Canadian Tire\'s earnings per share.',
    ],
    stats: [
      ['Offer price', '$28.60', '24.9% premium per share'],
      ['Deal value', '$2.16B', 'enterprise value'],
      ['Synergies', '$42M', 'per year, run-rate EBITDA'],
      ['EPS impact', '+2.7%', 'accretion by FY2028E'],
    ],
    deck: `${BASE}projects/canadian-tire-pet-valu-pitch-book.pdf`,
    xlsx: `${BASE}projects/canadian-tire-pet-valu-model.xlsx`,
  },
  {
    id: 'docs', kind: 'Equity research pitch · FARMSA competition', date: 'Nov 2026', headline: ['Sell', 'US$27.64 target, 17% downside'],
    title: 'Doximity (NYSE: DOCS): sell',
    pitch: [
      'We rated Doximity a sell with a US$27.64 target, 17% below its US$33.34 share price.',
      'AI spending is eating its margins and growth from existing customers has almost stopped, so the stock is priced for growth that is not coming.',
    ],
    model: [
      'Revenue and cost forecasts feed a DCF and a comparison with similar companies, blended into one price target.',
      'It also runs bear, base and bull cases and 100 stress-test scenarios.',
    ],
    stats: [
      ['Price target', 'US$27.64', 'vs US$33.34 close'],
      ['Downside', '17%', 'sell rating'],
      ['Stress test', '93 of 100', 'scenarios below the share price'],
    ],
    deck: `${BASE}projects/doximity-sell-pitch.pdf`,
    xlsx: `${BASE}projects/doximity-model.xlsx`,
  },
];

const Icon = ({ d }: { d: string }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const DECK = 'M3 4h18v12H3zM8 20h8M12 16v4';
const XLSX = 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3';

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
          <div className="project-body">
            <div className="project-text">
              <h3>The pitch</h3>
              <ul>{p.pitch.map(s => <li key={s}>{s}</li>)}</ul>
              <h3>What the model does</h3>
              <ul>{p.model.map(s => <li key={s}>{s}</li>)}</ul>
            </div>
            <div className="project-stats">
              {p.stats.map(([l, v, s]) => (
                <div key={l} className="pstat"><span className="label">{l}</span><span className="value">{v}</span><span className="sub">{s}</span></div>
              ))}
            </div>
          </div>
          <div className="project-files">
            <a className="file-btn primary" href={p.deck} target="_blank" rel="noopener"><Icon d={DECK} />View the pitch deck <small>PDF</small></a>
            <a className="file-btn" href={p.xlsx} download><Icon d={XLSX} />Download the Excel model <small>XLSX</small></a>
          </div>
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
            <div className="pw-links"><a href={p.deck} target="_blank" rel="noopener">Deck (PDF)</a><a href={p.xlsx} download>Model (Excel)</a></div>
          </div>
        ))}
      </div>
    </section>
  );
}
