import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { CopyButton, DownloadButton, MetricGrid, downloadBlob, downloadText } from './shared';

const fmtMoney = (n: number) =>
  n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

export function EmiCalculatorTool() {
  const [principal, setPrincipal] = useState(250000);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(20);

  const calc = useMemo(() => {
    const P = Math.max(0, principal);
    const n = Math.max(1, Math.round(years * 12));
    const r = rate / 100 / 12;
    const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    const interest = total - P;
    const interestPct = total > 0 ? (interest / total) * 100 : 0;
    return { emi, total, interest, interestPct, months: n };
  }, [principal, rate, years]);

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="lk-label" htmlFor="emi-p">Loan principal ($)</label>
          <input
            id="emi-p"
            type="number"
            min={0}
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
            className="lk-input font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="emi-r">Annual interest rate (%)</label>
          <input
            id="emi-r"
            type="number"
            step={0.1}
            min={0}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value) || 0)}
            className="lk-input font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="emi-y">Term (years)</label>
          <input
            id="emi-y"
            type="number"
            min={1}
            max={50}
            value={years}
            onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
            className="lk-input font-mono tabular-nums"
          />
        </div>
      </div>

      <MetricGrid
        items={[
          { label: 'Monthly payment', value: fmtMoney(calc.emi), accent: true },
          { label: 'Total interest', value: fmtMoney(calc.interest) },
          { label: 'Total repayment', value: fmtMoney(calc.total) },
          { label: 'Installments', value: `${calc.months} mo` },
        ]}
      />

      <div className="lk-panel p-4 space-y-2">
        <div className="flex justify-between text-xs text-[#665f52] dark:text-[#a29a8b] tabular-nums">
          <span>Principal share: {(100 - calc.interestPct).toFixed(1)}%</span>
          <span>Interest share: {calc.interestPct.toFixed(1)}%</span>
        </div>
        <div className="h-3 w-full rounded-full overflow-hidden bg-[#ece9e2] dark:bg-[#232328] flex">
          <div className="bg-[#1d1b17] dark:bg-[#ede7db]" style={{ width: `${100 - calc.interestPct}%` }} />
          <div className="bg-[#e0592a]" style={{ width: `${calc.interestPct}%` }} />
        </div>
      </div>
    </div>
  );
}

export function CompoundInterestTool() {
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(400);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(15);

  const proj = useMemo(() => {
    const r = rate / 100 / 12;
    let balance = initial;
    let contrib = initial;
    const rows: { year: number; contributed: number; interest: number; balance: number }[] = [];
    for (let y = 1; y <= Math.max(1, Math.min(50, years)); y++) {
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + r) + monthly;
        contrib += monthly;
      }
      rows.push({ year: y, contributed: contrib, interest: balance - contrib, balance });
    }
    const last = rows[rows.length - 1];
    return { rows, last };
  }, [initial, monthly, rate, years]);

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="lk-label" htmlFor="ci-init">Initial deposit ($)</label>
          <input id="ci-init" type="number" value={initial} onChange={(e) => setInitial(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
        <div>
          <label className="lk-label" htmlFor="ci-mo">Monthly contribution ($)</label>
          <input id="ci-mo" type="number" value={monthly} onChange={(e) => setMonthly(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
        <div>
          <label className="lk-label" htmlFor="ci-rate">Annual return (%)</label>
          <input id="ci-rate" type="number" step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
        <div>
          <label className="lk-label" htmlFor="ci-yrs">Years</label>
          <input id="ci-yrs" type="number" min={1} max={50} value={years} onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))} className="lk-input font-mono tabular-nums" />
        </div>
      </div>

      <MetricGrid
        items={[
          { label: 'Final balance', value: fmtMoney(proj.last.balance), accent: true },
          { label: 'Total contributed', value: fmtMoney(proj.last.contributed) },
          { label: 'Interest earned', value: fmtMoney(proj.last.interest) },
          { label: 'Growth factor', value: proj.last.contributed > 0 ? `${(proj.last.balance / proj.last.contributed).toFixed(2)}×` : '—' },
        ]}
      />

      <div className="lk-panel overflow-x-auto max-h-72 overflow-y-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#f6f4ef] dark:bg-[#16161a] border-b border-[#e3e0d8] dark:border-[#242427] sticky top-0">
            <tr>
              <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b]">Year</th>
              <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b] text-right">Contributed</th>
              <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b] text-right">Interest</th>
              <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b] text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {proj.rows.map((r) => (
              <tr key={r.year} className="border-b border-[#f0ede6] dark:border-[#1c1c20] last:border-0">
                <td className="py-2 px-4 font-mono tabular-nums">{r.year}</td>
                <td className="py-2 px-4 font-mono tabular-nums text-right">{fmtMoney(r.contributed)}</td>
                <td className="py-2 px-4 font-mono tabular-nums text-right text-[#2d7a43] dark:text-[#7fc98f]">{fmtMoney(r.interest)}</td>
                <td className="py-2 px-4 font-mono tabular-nums text-right font-medium">{fmtMoney(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PercentageCalculatorTool() {
  const [p1, setP1] = useState(15);
  const [v1, setV1] = useState(240);
  const [a2, setA2] = useState(32);
  const [b2, setB2] = useState(128);
  const [from3, setFrom3] = useState(120);
  const [to3, setTo3] = useState(150);

  const r1 = (p1 / 100) * v1;
  const r2 = b2 !== 0 ? (a2 / b2) * 100 : 0;
  const r3 = from3 !== 0 ? ((to3 - from3) / from3) * 100 : 0;

  return (
    <div className="space-y-3">
      <div className="lk-panel p-4 flex flex-wrap items-center gap-3 text-sm">
        <span>What is</span>
        <input type="number" value={p1} onChange={(e) => setP1(Number(e.target.value) || 0)} className="lk-input w-24 font-mono tabular-nums py-1.5" />
        <span>% of</span>
        <input type="number" value={v1} onChange={(e) => setV1(Number(e.target.value) || 0)} className="lk-input w-28 font-mono tabular-nums py-1.5" />
        <span>=</span>
        <span className="font-mono font-semibold text-base text-[#b0401a] dark:text-[#ff8b5e] tabular-nums ml-auto">
          {Number(r1.toFixed(4))}
        </span>
      </div>
      <div className="lk-panel p-4 flex flex-wrap items-center gap-3 text-sm">
        <input type="number" value={a2} onChange={(e) => setA2(Number(e.target.value) || 0)} className="lk-input w-24 font-mono tabular-nums py-1.5" />
        <span>is what % of</span>
        <input type="number" value={b2} onChange={(e) => setB2(Number(e.target.value) || 0)} className="lk-input w-28 font-mono tabular-nums py-1.5" />
        <span>=</span>
        <span className="font-mono font-semibold text-base text-[#b0401a] dark:text-[#ff8b5e] tabular-nums ml-auto">
          {r2.toFixed(2)}%
        </span>
      </div>
      <div className="lk-panel p-4 flex flex-wrap items-center gap-3 text-sm">
        <span>Change from</span>
        <input type="number" value={from3} onChange={(e) => setFrom3(Number(e.target.value) || 0)} className="lk-input w-24 font-mono tabular-nums py-1.5" />
        <span>to</span>
        <input type="number" value={to3} onChange={(e) => setTo3(Number(e.target.value) || 0)} className="lk-input w-28 font-mono tabular-nums py-1.5" />
        <span>=</span>
        <span className="font-mono font-semibold text-base text-[#b0401a] dark:text-[#ff8b5e] tabular-nums ml-auto">
          {r3 >= 0 ? '+' : ''}{r3.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

export function TipCalculatorTool() {
  const [bill, setBill] = useState(124.5);
  const [tipPct, setTipPct] = useState(18);
  const [people, setPeople] = useState(4);

  const tip = bill * (tipPct / 100);
  const total = bill + tip;
  const perPerson = total / Math.max(1, people);

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="lk-label" htmlFor="tip-bill">Bill amount ($)</label>
          <input id="tip-bill" type="number" min={0} step={0.01} value={bill} onChange={(e) => setBill(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
        <div>
          <label className="lk-label" htmlFor="tip-pct">Tip (%)</label>
          <input id="tip-pct" type="number" min={0} max={100} value={tipPct} onChange={(e) => setTipPct(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
        <div>
          <label className="lk-label" htmlFor="tip-ppl">Split between</label>
          <input id="tip-ppl" type="number" min={1} max={100} value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value) || 1))} className="lk-input font-mono tabular-nums" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {[10, 15, 18, 20, 25].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setTipPct(p)}
            className={tipPct === p ? 'lk-btn-primary py-1 px-3 text-xs' : 'lk-btn-secondary py-1 px-3 text-xs'}
          >
            {p}%
          </button>
        ))}
      </div>
      <MetricGrid
        items={[
          { label: 'Tip amount', value: fmtMoney(tip) },
          { label: 'Total bill', value: fmtMoney(total) },
          { label: 'Tip per person', value: fmtMoney(tip / Math.max(1, people)) },
          { label: 'Each person pays', value: fmtMoney(perPerson), accent: true },
        ]}
      />
    </div>
  );
}

const UNIT_GROUPS: Record<string, Record<string, number>> = {
  Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  Weight: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.45359237, oz: 0.028349523125, t: 1000 },
  Data: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
  Time: { s: 1, ms: 0.001, min: 60, hr: 3600, day: 86400, week: 604800 },
};

export function UnitConverterTool() {
  const [group, setGroup] = useState('Length');
  const [value, setValue] = useState(1);
  const [fromUnit, setFromUnit] = useState('km');

  const units = UNIT_GROUPS[group];
  const base = value * (units[fromUnit] || 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {Object.keys(UNIT_GROUPS).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              setGroup(g);
              setFromUnit(Object.keys(UNIT_GROUPS[g])[0]);
            }}
            className={group === g ? 'lk-btn-primary py-1.5 px-3 text-xs' : 'lk-btn-secondary py-1.5 px-3 text-xs'}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="lk-panel p-4 grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-3">
        <div>
          <label className="lk-label" htmlFor="uc-val">Value</label>
          <input
            id="uc-val"
            type="number"
            value={value}
            onChange={(e) => setValue(Number(e.target.value) || 0)}
            className="lk-input font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="uc-unit">Unit</label>
          <select
            id="uc-unit"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="lk-input font-mono"
          >
            {Object.keys(units).map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(units).map(([u, factor]) => {
          const out = base / factor;
          const display = Math.abs(out) >= 1e6 || (Math.abs(out) > 0 && Math.abs(out) < 1e-4)
            ? out.toExponential(4)
            : Number(out.toFixed(6)).toString();
          return (
            <div key={u} className="lk-panel p-3.5">
              <div className="text-xs text-[#665f52] dark:text-[#a29a8b] font-mono">{u}</div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums truncate">{display}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function QrCodeGeneratorTool() {
  const [content, setContent] = useState('https://x.com/_Nachindhaa');
  const [size, setSize] = useState(280);
  const [dark, setDark] = useState('#1d1b17');
  const [light, setLight] = useState('#ffffff');
  const [dataUrl, setDataUrl] = useState('');
  const [svgStr, setSvgStr] = useState('');

  useEffect(() => {
    const val = content.trim() || ' ';
    let active = true;
    QRCode.toDataURL(val, { width: size, margin: 2, color: { dark, light } })
      .then((url) => active && setDataUrl(url))
      .catch(() => active && setDataUrl(''));
    QRCode.toString(val, { type: 'svg', width: size, margin: 2, color: { dark, light } })
      .then((s) => active && setSvgStr(s))
      .catch(() => active && setSvgStr(''));
    return () => {
      active = false;
    };
  }, [content, size, dark, light]);

  const downloadPng = () => {
    if (!dataUrl) return;
    fetch(dataUrl)
      .then((r) => r.blob())
      .then((b) => downloadBlob(b, 'qrcode.png'));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
      <div className="lk-panel p-4 space-y-4">
        <div>
          <label className="lk-label" htmlFor="qr-in">URL, text, Wi-Fi string, or email</label>
          <textarea
            id="qr-in"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="lk-textarea font-mono text-xs"
            placeholder="https://example.com"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#5e584e] dark:text-[#a8a093]">Output size</span>
            <span className="font-mono tabular-nums">{size}×{size} px</span>
          </div>
          <input type="range" min={160} max={512} step={16} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-[#e0592a]" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center gap-2.5 text-xs font-mono">
            <input type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="h-9 w-11 rounded cursor-pointer" />
            <span>Foreground {dark}</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs font-mono">
            <input type="color" value={light} onChange={(e) => setLight(e.target.value)} className="h-9 w-11 rounded cursor-pointer" />
            <span>Background {light}</span>
          </label>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <DownloadButton primary label="Download PNG" disabled={!dataUrl} onClick={downloadPng} />
          <DownloadButton label="Download SVG" disabled={!svgStr} onClick={() => downloadText(svgStr, 'qrcode.svg', 'image/svg+xml')} />
          <CopyButton text={content} label="Copy text" />
        </div>
      </div>

      <div className="lk-panel p-6 flex flex-col items-center justify-center">
        {dataUrl ? (
          <img src={dataUrl} alt="Generated QR code" className="rounded border border-[#e3e0d8] dark:border-[#242427] max-w-full" />
        ) : (
          <div className="text-xs text-[#665f52]">Enter text to render QR code</div>
        )}
      </div>
    </div>
  );
}
