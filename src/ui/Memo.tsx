// One-page memo, printed to PDF by the browser (Print > Save as PDF) as a landscape slide: headline numbers, a chart,
// four numbered takeaways, then a row of tables. Every page type (project finance, utility, data centres, equities)
// fills the same layout; everything in it is computed from the live model at the moment of printing. The thesis is
// the reader's own text.
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Model, Results } from '../engine/sheet.ts';
import type { Module } from '../engine/projectFinance.ts';
import { equityValue, solve } from './Analysis.tsx';
import { Tornado } from './Charts.tsx';
import { fmt } from './ModelPage.tsx';

type V = Record<string, number>;
type SensRow = { label: string; lo: number; hi: number; loLabel: string; hiLabel: string };
export type Sens = { base: number; rows: SensRow[] };

export function MemoCard({ slide, blocked }: { slide: (thesis: string) => ReactNode; blocked?: string }) {
  const [thesis, setThesis] = useState('');
  const [memo, setMemo] = useState<ReactNode>();
  useEffect(() => { if (memo) { const t = setTimeout(() => print(), 50); return () => clearTimeout(t); } }, [memo]);
  const build = () => setMemo(<article className="memo memo-slide">{slide(thesis.trim())}</article>);
  return (
    <>
      <div className="card">
        <h2>Investment committee memo</h2>
        <p className="note">A one-page summary of this case, from the inputs as they are now: headline value and returns, the main tables, the largest sensitivities and the calibration result. Add a thesis if you want one, then save the print as a PDF.</p>
        <textarea className="memo-thesis" rows={3} maxLength={700} value={thesis} onChange={e => setThesis(e.target.value)} placeholder="Thesis (optional, printed at the top)" />
        {blocked && <p className="note">{blocked}</p>}
        <button className="btn primary" onClick={build} disabled={!!blocked}>Print memo / save as PDF</button>
      </div>
      {memo && createPortal(memo, document.body)}
    </>
  );
}

// The slide layout. stats: label, value, small print; the first is the lead tile. lowCols overrides the bottom row's columns.
export type Box = { title: ReactNode; body: ReactNode; note?: ReactNode };
export function Slide({ kicker, title, about, sub, thesis, stats, chart, points, boxes, foot, lowCols }: {
  kicker: string; title: string; about?: string; sub: ReactNode; thesis: string; stats: [string, string, string][];
  chart: Box; points: [string, ReactNode][]; boxes: Box[]; foot: ReactNode; lowCols?: string;
}) {
  const box = (b: Box, k: number) => <section key={k} className="sl-box"><h2>{b.title}</h2>{b.body}{b.note && <p className="sl-note">{b.note}</p>}</section>;
  return (
    <>
      <header className="sl-head">
        <div>
          <div className="sl-kicker">{kicker}</div>
          <h1>{title}</h1>
          {about && <p className="sl-about">{about}</p>}
          <p className="sl-sub">{sub}</p>
          {thesis && <p className="sl-thesis"><b>Thesis.</b> {thesis}</p>}
        </div>
        <div className="sl-stats">
          {stats.map(([l, x, small], i) => <div key={l} className={i ? 'sl-stat' : 'sl-stat lead'}><span>{l}</span><b>{x}</b><small>{small}</small></div>)}
        </div>
      </header>
      <div className="sl-mid">
        {box(chart, 0)}
        <section className="sl-points">
          {points.map(([h, t], i) => <div key={h} className="sl-point"><span className="sl-num">{i + 1}</span><div><h3>{h}</h3><p>{t}</p></div></div>)}
        </section>
      </div>
      <div className="sl-low" style={lowCols ? { gridTemplateColumns: lowCols } : undefined}>{boxes.map(box)}</div>
      <footer className="sl-foot">{foot}</footer>
    </>
  );
}

// Shared pieces: a label / value table (third item marks a total row), a two-way table (base: the bold cell),
// the tornado for the chart box, and the takeaways on calibration and the largest driver.
export const Rows = ({ rows }: { rows: [string, string, boolean?][] }) => <table><tbody>{rows.map(([l, x, t]) => <tr key={l} className={t ? 'total' : undefined}><td>{l}</td><td>{x}</td></tr>)}</tbody></table>;
export const Grid = ({ head, cols, rows, base }: { head: string; cols: string[]; rows: [string, string[]][]; base?: [number, number] }) => (
  <table>
    <thead><tr><th>{head}</th>{cols.map((c, j) => <th key={j}>{c}</th>)}</tr></thead>
    <tbody>{rows.map(([l, cells], i) => <tr key={i}><td>{l}</td>{cells.map((c, j) => <td key={j} className={base?.[0] === i && base[1] === j ? 'sl-base' : undefined}>{c}</td>)}</tr>)}</tbody>
  </table>
);
const top = (sens: Sens) => [...sens.rows].sort((a, b) => Math.abs(b.hi - b.lo) - Math.abs(a.hi - a.lo));
export const sensChart = (title: string, sens: Sens, f: (x: number) => string): Box => ({
  title, body: <Tornado rows={top(sens).slice(0, 6)} base={sens.base} fmt={f} />,
  note: `Each bar moves one input and holds the rest. Dashed line: base case, ${f(sens.base)}.`,
});
export function lastPoint(checks: Module['checks'], res: Results, sens: Sens, f: (x: number) => string): [string, ReactNode] {
  const used = (checks ?? []).filter(c => !c.info);
  if (!used.length) {
    const t = top(sens)[0];
    return ['What moves the value most', t ? <>{t.label}: <b>{f(t.lo)}</b> at {t.loLabel} and <b>{f(t.hi)}</b> at {t.hiLabel}, against {f(sens.base)} in the base case.</> : 'No input was tested.'];
  }
  const passed = used.filter(c => Math.abs(c.model(res) / c.published - 1) <= (c.tol ?? 0.01));
  const eg = used.find(c => !/solved/.test(c.label)) ?? used[0];
  const label = eg.label.replace(/\s*\(.*?\)/g, '');
  return ['Checked against published figures', <>
    <b>{passed.length} of {used.length}</b> published figures are reproduced within tolerance. Example: {label} ({fmt(eg.published, eg.fmt)} published, {fmt(eg.model(res), eg.fmt)} in the model). Each check and its source is listed on the site.
  </>];
}
export const firstSentence = (s?: string) => (s ? `${s.split(/(?<=\.)\s/)[0]} ` : '');
export const memoFoot = (ccy: string) => `${ccy} millions, nominal. Model output, ${new Date().toLocaleDateString('en-CA')}. Built from public sources; inputs marked est. on the site are estimates with their method shown. Not investment advice.`;

// Project finance (P3, renewables, toll roads).
type PfSens = Sens & { grid: { rows: { label: string; cells: number[] }[]; cols: string[]; rowHead: string; colHead: string } };
export function pfSlide(mod: Module, m: Model, v: V, res: Results, sens: PfSens, thesis: string): ReactNode {
  const minD = (ov: V) => { m.set({ ...v, ...ov }); return m.results().scalar.min_dscr; };
  const b = { opex1: solve(x => minD({ st_opex: x }), 1, 0, 10), opexLock: solve(x => minD({ st_opex: x }), v.lockup, 0, 10), rev1: solve(x => minD({ st_rev: x }), 1, -1, 0) };
  m.set(v);
  const s = res.scalar, ne = !!mod.noEntry;
  const pct = (x: number) => fmt(x, 'pct'), mx = (x: number) => fmt(x, 'x');
  const f = (x: number) => fmt(x, ne ? 'num' : 'pct');
  const be = (x: number | undefined, sign = 1) => (x === undefined ? 'beyond the tested range' : pct(sign * x));
  const ops = res.row.year.filter((_, k) => res.row.ops_flag[k] === 1);
  const ev = (r: number) => fmt(equityValue(res, r));
  const sized = Math.abs(s.min_dscr_b - s.min_dscr) > 0.005;
  const nz = (a: [string, number][]) => a.filter(([, x]) => Math.abs(x) > 0.05).map(([l, x]) => [l, fmt(x)] as [string, string]);
  const g = sens.grid, c = [1, 2, 3];

  const coverage: [string, string][] = [
    ...(ne ? [] : [['Equity IRR, after tax', pct(s.equity_irr)], ['Project IRR, after tax', pct(s.project_irr)], ['Equity MOIC', mx(s.moic)], ['Average cash yield', pct(s.avg_yield)]] as [string, string][]),
    ['Senior debt', fmt(s.debt)], ['Minimum / average DSCR', `${mx(s.min_dscr)} / ${mx(s.avg_dscr)}`],
    ...(sized ? [['Minimum DSCR, sizing case', mx(s.min_dscr_b)]] as [string, string][] : []),
    ['LLCR', mx(s.llcr)], ...(ne ? [] : [['Gearing', pct(s.gearing)]] as [string, string][]),
  ];
  return (
    <Slide
      kicker="Infrastructure valuation · Project finance"
      title={mod.name} about={mod.blurb} thesis={thesis}
      sub={ne
        ? <>At an 8% target IRR the equity is worth <b>C${ev(0.08)}m</b>. Senior debt of C${fmt(s.debt)}m has a minimum DSCR of <b>{mx(s.min_dscr)}</b>.</>
        : <>The equity earns <b>{pct(s.equity_irr)}</b> after tax, a {mx(s.moic)} multiple. Senior debt of C${fmt(s.debt)}m has a minimum DSCR of <b>{mx(s.min_dscr)}</b> against a {mx(v.dscr)} target.</>}
      stats={[
        ...(ne
          ? [['Equity value at 8%', `C$${ev(0.08)}m`, "buyer's target IRR"], ['Value at 9% to 7%', `C$${ev(0.09)} to ${ev(0.07)}m`, 'target IRR range']]
          : [['Equity IRR', pct(s.equity_irr), 'levered, after tax'], ['Equity MOIC', mx(s.moic), `payback in ${fmt(s.payback, 'year')}`]]) as [string, string, string][],
        ['Minimum DSCR', mx(s.min_dscr), `target ${mx(v.dscr)}`], ['Senior debt', `C$${fmt(s.debt)}m`, `LLCR ${mx(s.llcr)}`],
      ]}
      chart={sensChart(`What moves the ${ne ? 'equity value at 8% (C$m)' : 'equity IRR'}`, sens, f)}
      points={[
        ne
          ? ['What the equity is worth', <>{firstSentence(mod.noEntry)}At a 7% to 9% target IRR the range is <b>C${ev(0.09)}m to C${ev(0.07)}m</b>.</>]
          : ['Returns', <>The equity earns <b>{pct(s.equity_irr)}</b> after tax, a <b>{mx(s.moic)}</b> multiple with payback in {fmt(s.payback, 'year')}. The project earns {pct(s.project_irr)} before debt, and the average cash yield is {pct(s.avg_yield)}.</>],
        ['Debt and coverage', <>Senior debt of <b>C${fmt(s.debt)}m</b>{ne ? '' : ` (gearing ${pct(s.gearing)})`} has a minimum DSCR of <b>{mx(s.min_dscr)}</b>, average {mx(s.avg_dscr)}{sized ? `, ${mx(s.min_dscr_b)} on the case the debt is sized on` : ''}. The target is {mx(v.dscr)} and the lock-up {mx(v.lockup)}. Operations run {ops[0]} to {ops.at(-1)}.</>],
        ['Room for things to go wrong', <>Operating costs can rise <b>{be(b.opex1)}</b> before coverage falls to 1.00x, and revenue can fall <b>{be(b.rev1, -1)}</b>. Costs can rise {be(b.opexLock)} before cash is locked up. Debt service is held as fixed at close, as lenders test a closed deal.</>],
        lastPoint(mod.checks, res, sens, f),
      ]}
      boxes={[
        ne
          ? { title: 'Equity value by target IRR (C$m)', body: <Rows rows={[['At 7%', ev(0.07)], ['At 8%', ev(0.08), true], ['At 9%', ev(0.09)]]} />, note: "Value of 100% of the equity at a buyer's target IRR." }
          : { title: 'Sources and uses at COD (C$m)', body: <Rows rows={[...nz([['Construction capex', s.capex_total], ['Other project costs', s.other_total], ['Interest during construction', s.idc], ['Equity bridge loan interest', s.ebl_int], ['DSRA funding', s.dsra_init]]), ['Total uses', fmt(s.uses), true], ...nz([['Completion payment', s.cp_src], ['Senior debt', s.debt], ['Equity', s.equity]])]} /> },
        { title: ne ? 'Debt and coverage' : 'Returns and coverage', body: <Rows rows={coverage} /> },
        { title: 'Key assumptions', body: <Rows rows={[
          ['Operations', `${ops[0]} to ${ops.at(-1)}`], ...(ne ? [] : [['Construction cost', `C$${fmt(v.capex)}m`]] as [string, string][]),
          ['All-in interest rate', pct(v.rate)], ['Debt tenor', `${fmt(v.tenor, 'int')} years`], ['Target DSCR / lock-up', `${mx(v.dscr)} / ${mx(v.lockup)}`],
          ['Inflation', pct(v.cpi)], ['Tax rate', pct(v.tax_rate)],
        ]} />, note: ne ? undefined : 'Construction cost in start-year dollars.' },
        { title: ne ? 'Equity value at 8% (C$m)' : 'Equity IRR sensitivity', body: <Grid head={g.rowHead} cols={c.map(j => g.cols[j])} rows={c.map(i => [g.rows[i].label, c.map(j => f(g.rows[i].cells[j]))])} base={[1, 1]} />,
          note: ne ? 'Rows move revenue, columns operating costs. Bold is the model as printed.' : 'Columns move construction cost, with the debt re-sized. Bold is the model as printed.' },
      ]}
      foot={memoFoot('C$')}
    />
  );
}
