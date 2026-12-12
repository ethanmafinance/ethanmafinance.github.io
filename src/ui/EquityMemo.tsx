// One-page equity valuation, laid out as a landscape slide: headline numbers, the football field, four takeaways
// (intrinsic value, relative value, what the price implies, how the implied price is built), then the DCF bridge,
// key assumptions, peer multiples and a DCF sensitivity. Everything is computed from the model as it stands at print.
import type { ReactNode } from 'react';
import type { Results } from '../engine/sheet.ts';
import type { Answers, Company } from '../engine/dcf.ts';
import { multiples, type Row } from '../engine/comps.ts';
import type { Method } from '../engine/fit.ts';
import { valuation } from '../engine/valuation.ts';
import { fmt } from './ModelPage.tsx';
import { FootballField } from './Valuation.tsx';

type V = Record<string, number>;
const CASE = { downside: 'Bear', base: 'Base', upside: 'Bull' } as const;
const METHOD: Record<Method, string> = { dcf_g: 'DCF perpetuity growth', dcf_x: 'DCF exit multiple', ev_ebitda: 'peer EV / EBITDA', pe: 'peer P / E', pe_f: 'peer forward P / E', ev_rev: 'peer EV / revenue', ev_rev_f: 'peer forward EV / revenue' };

export type SlideInput = {
  co: Company; a: Answers; values: V; res: Results; ccy: string; title: string; thesis: string;
  peers?: Row[]; basis?: string; missing: string[]; implied?: number;
  grid: number[][]; w0: number; wSteps: number[]; gSteps: number[];
};

export function EquitySlide({ co, a, values: v, res, ccy, title, thesis, peers, basis, missing, implied, grid, w0, wSteps, gSteps }: SlideInput): ReactNode {
  const s = res.scalar;
  const val = valuation({ co, values: v, res, peers: peers ?? [], missing });
  const k = a.scenario === 'downside' ? 0 : a.scenario === 'upside' ? 2 : 1;
  const mix = val.mixes[k], base = val.mixes[1];
  const caseName = CASE[a.scenario];
  const px = (x?: number) => (x === undefined || !Number.isFinite(x) ? 'n/m' : `${ccy}${fmt(x, 'px')}`);
  const pct = (x?: number) => (x === undefined || !Number.isFinite(x) ? 'n/m' : fmt(x, 'pct'));
  const mx = (x?: number) => (x === undefined ? 'n/m' : fmt(x, 'x'));
  const up = mix ? mix.value / v.price - 1 : undefined;
  const [perp, exit] = val.bars;
  const dcfOk = val.fit.verdict !== 'no';
  const own = multiples(val.self);
  const nPeers = peers?.length ?? 0;
  const comps = val.bars.filter(b => b.label.startsWith('Comps') && !b.off);
  const compLo = comps.length ? Math.min(...comps.map(b => b.lo)) : undefined, compHi = comps.length ? Math.max(...comps.map(b => b.hi)) : undefined;
  // The two medians quoted: earnings multiples where they exist, else revenue.
  const medians = ([['EV / EBITDA', val.q.evEbitda?.[1], own.evEbitda], ['P / E', val.q.pe?.[1], own.pe], ['EV / revenue', val.q.evRev?.[1], own.evRev]] as [string, number | undefined, number | undefined][])
    .filter(([, m]) => m !== undefined).slice(0, 2);
  const weights = base ? (Object.entries(base.weights) as [Method, number][]).filter(([, w]) => w > 0) : [];
  const yearEnd = co.fyEnds.at(-1)!.slice(0, 4);

  const takeaways: [string, ReactNode][] = [
    ['Intrinsic value (DCF)', dcfOk
      ? <>Base case DCF: <b>{px(perp.mid)}</b> with perpetuity growth, <b>{px(exit.mid)}</b> with an exit multiple. Terminal value is {pct(s.tv_share)} of the total.{val.fit.verdict === 'caution' && <> Use with care: {val.fit.reasons[0]}</>}</>
      : <>A DCF is not meaningful here, so it gets no weight. {val.fit.reasons[0]}</>],
    ['Relative value (peers)', comps.length
      ? <>Peers trade at a median {medians.map(([l, m, o], i) => <span key={l}>{i ? ' and ' : ''}<b>{mx(m)}</b> {l}{o !== undefined ? ` (${co.ticker} ${mx(o)})` : ''}</span>)}. Peer multiples value the shares at <b>{px(compLo)} to {px(compHi)}</b>.</>
      : <>No peer multiple is meaningful for {co.ticker}, so the implied price rests on the DCF.</>],
    ['What the price implies', implied !== undefined
      ? <>The price of {px(v.price)} implies <b>{pct(implied)}</b> revenue growth next year, against {pct(v.g1)} in this model.</>
      : <>No growth rate between -30% and +60% explains the price, so the gap comes from margins, reinvestment or the discount rate.</>],
    ['How the implied price is built', base
      ? <>Weights: {weights.map(([m, w]) => `${METHOD[m]} ${Math.round(w * 100)}%`).join(', ')}. Bear to bull case: <b>{px(val.mixes[0]?.value)} to {px(val.mixes[2]?.value)}</b>.</>
      : <>No method gives a meaningful value.</>],
  ];

  const bridge: [string, string, boolean?][] = [
    ['Enterprise value', fmt(s.ev)],
    ...(Math.abs(s.stub_fcf) >= 0.5 ? [['Cash flow since FY end', fmt(s.stub_fcf)] as [string, string]] : []),
    ['Less net debt', fmt(-(v.debt - v.cash))],
    ...(v.nci + v.pref ? [['Less minorities, preferred', fmt(-(v.nci + v.pref))] as [string, string]] : []),
    ['Equity value', fmt(s.eq), true],
    ['Shares (m)', fmt(v.shares)],
    [`DCF price (${caseName.toLowerCase()})`, px(s.per_share), true],
  ];
  const assumptions: [string, string][] = [
    ['Forecast', `${v.years} years`],
    ['Revenue growth', `${pct(v.g1)} to ${pct(v.g_term)}`],
    ['EBIT margin', `${pct(v.m1)} to ${pct(v.m_target)}`],
    ['Reinvestment, year 1', pct(v.reinv1)],
    ['Tax rate', pct(v.tax)],
    ['WACC', v.wacc_mode ? `${pct(s.wacc)} (entered)` : pct(s.wacc)],
    ...(v.wacc_mode ? [] : [['Cost of equity', pct(s.ke)], ['Cost of debt, net', pct(s.kd_at)]] as [string, string][]),
    v.tv_mode ? ['Exit multiple', `${mx(v.exit_mult)} EBITDA`] : ['Terminal growth', `${pct(v.g_term)} (${mx(s.tv_mult_implied)} EBITDA)`],
  ];
  const peerRows: [string, number | undefined, readonly number[] | undefined][] = [
    ['EV / EBITDA', own.evEbitda, val.q.evEbitda], ['EV / revenue', own.evRev, val.q.evRev],
    ['P / E', own.pe, val.q.pe], ['Forward P / E', own.peF, val.q.peF],
  ];
  const mid = Math.floor(wSteps.length / 2);
  const sens = [mid - 1, mid, mid + 1];

  return (
    <>
      <header className="sl-head">
        <div>
          <div className="sl-kicker">Equity valuation · {caseName} case · price {co.price.date}</div>
          <h1>{title}</h1>
          <p className="sl-sub">{mix
            ? <>Implied share price of <b>{px(mix.value)}</b> against a price of {px(v.price)}: {up! >= 0 ? 'upside' : 'downside'} of <b>{pct(Math.abs(up!))}</b>.</>
            : <>No method gives a meaningful implied price.</>}</p>
          {thesis && <p className="sl-thesis"><b>Thesis.</b> {thesis}</p>}
        </div>
        <div className="sl-stats">
          <div className="sl-stat lead"><span>Implied share price</span><b>{px(mix?.value)}</b><small>weighted, {caseName.toLowerCase()} case</small></div>
          <div className="sl-stat"><span>{up !== undefined && up < 0 ? 'Downside' : 'Upside'}</span><b>{pct(up === undefined ? undefined : Math.abs(up))}</b><small>to the current price</small></div>
          <div className="sl-stat"><span>Current price</span><b>{px(v.price)}</b><small>close, {co.price.date}</small></div>
          <div className="sl-stat"><span>52-week range</span><b>{co.price.lo52 && co.price.hi52 ? `${fmt(co.price.lo52, 'px')} to ${fmt(co.price.hi52, 'px')}` : 'n/a'}</b><small>{ccy} per share</small></div>
        </div>
      </header>

      <div className="sl-mid">
        <section className="sl-box">
          <h2>Football field ({ccy} per share)</h2>
          <FootballField bars={val.bars} price={v.price} implied={mix?.value} ccy={ccy} />
          <p className="sl-note">Bars: bear to bull case (DCF), peer 25th to 75th percentile (comps). Tick: base case or median. Solid line: price. Dotted: implied price.</p>
        </section>
        <section className="sl-points">
          {takeaways.map(([h, t], i) => (
            <div key={h} className="sl-point"><span className="sl-num">{i + 1}</span><div><h3>{h}</h3><p>{t}</p></div></div>
          ))}
        </section>
      </div>

      <div className="sl-low">
        <section className="sl-box">
          <h2>DCF value bridge ({ccy}m)</h2>
          <table><tbody>{bridge.map(([l, x, b]) => <tr key={l} className={b ? 'total' : undefined}><td>{l}</td><td>{x}</td></tr>)}</tbody></table>
          {!dcfOk && <p className="sl-note">The DCF is not meaningful for {co.ticker}. Shown for reference only, with no weight.</p>}
        </section>
        <section className="sl-box">
          <h2>Key assumptions</h2>
          <table><tbody>{assumptions.map(([l, x]) => <tr key={l}><td>{l}</td><td>{x}</td></tr>)}</tbody></table>
          <p className="sl-note">Growth and margin run from year 1 to the last forecast year. Debt cost is after tax.</p>
        </section>
        <section className="sl-box">
          <h2>Peer multiples</h2>
          <table className="sl-peers">
            <thead><tr><th>Multiple</th><th>{co.ticker}</th><th>Median</th><th>Range</th></tr></thead>
            <tbody>{peerRows.map(([l, o, qs]) => <tr key={l}><td>{l}</td><td>{mx(o)}</td><td>{mx(qs?.[1])}</td><td>{qs ? `${mx(qs[0])} to ${mx(qs[2])}` : 'n/m'}</td></tr>)}</tbody>
          </table>
          <p className="sl-note">{nPeers ? `${nPeers} peers: ${basis}` : 'No peer group.'}</p>
        </section>
        <section className="sl-box">
          <h2>DCF sensitivity ({ccy} per share)</h2>
          {!dcfOk ? <p className="sl-note">Not shown: the DCF is not meaningful for {co.ticker}.</p> : <><table>
            <thead><tr><th>WACC</th>{sens.map(j => <th key={j}>g {pct(v.g_term + gSteps[j])}</th>)}</tr></thead>
            <tbody>{sens.map(i => <tr key={i}><td>{pct(w0 + wSteps[i])}</td>{sens.map(j => <td key={j} className={i === mid && j === mid ? 'sl-base' : undefined}>{fmt(grid[i][j], 'px')}</td>)}</tr>)}</tbody>
          </table>
          <p className="sl-note">Rows move WACC, columns terminal growth (g). Bold is the model as printed.</p></>}
        </section>
      </div>

      <footer className="sl-foot">
        Sources: SEC filings to FY{yearEnd}; close {co.price.date} ({co.price.symbol}); peer multiples from each peer's latest filing and close{co.cons?.date ? `; analyst consensus, Yahoo Finance, ${co.cons.date}` : ''}.
        {missing.length > 0 && ` Not tagged in the XBRL data: ${missing.join(', ')}.`} Model output from public data, not investment advice.
      </footer>
    </>
  );
}
