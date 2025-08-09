import React, { useMemo, useState } from "react";
import Papa from "papaparse";
import { Calculator, RefreshCw, TrendingUp, Ticket, Shirt, DollarSign, Link as LinkIcon, Disc3, Info } from "lucide-react";

// Helper
const pct = (num: number, den: number) => {
  if (!den || den === 0 || !isFinite(den)) return null;
  if (num < 0 || den < 0) return null;
  const v = (num / den) * 100;
  if (!isFinite(v)) return null;
  return v;
};

const perThousand = (num: number, den: number) => {
  if (!den || den === 0) return null;
  const v = (num / den) * 1000;
  return isFinite(v) ? v : null;
};

const fmtPct = (v: number | null) => (v == null ? "—" : `${v.toFixed(1)}%`);
const fmtNum = (v: number | null) => (v == null ? "—" : v.toFixed(2));

const Card: React.FC<{ title: string; icon?: React.ReactNode; children: React.ReactNode }>
  = ({ title, icon, children }) => (
  <div className="rounded-2xl shadow-sm bg-white/70 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 p-5">
    <div className="flex items-center gap-2 mb-4">
      {icon}
      <h3 className="text-lg font-semibold">{title}</h3>
    </div>
    {children}
  </div>
);

const Row: React.FC<{ label: string; value: React.ReactNode; hint?: string }>
  = ({ label, value, hint }) => (
  <div className="grid grid-cols-12 items-center py-2">
    <div className="col-span-7 md:col-span-8 text-sm text-zinc-700 dark:text-zinc-200">
      <div className="flex items-center gap-2">
        <span>{label}</span>
        {hint && (
          <span title={hint} className="inline-flex items-center text-zinc-400">
            <Info className="w-4 h-4" />
          </span>
        )}
      </div>
    </div>
    <div className="col-span-5 md:col-span-4 text-right font-medium">{value}</div>
  </div>
);

const NumberInput: React.FC<{
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  step?: number;
  min?: number;
}> = ({ label, value, onChange, step = 1, min = 0 }) => (
  <label className="flex flex-col gap-1">
    <span className="text-xs text-zinc-500">{label}</span>
    <input
      type="number"
      inputMode="decimal"
      step={step}
      min={min}
      className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      value={value ?? ""}
      onChange={(e) => {
        const val = e.target.value;
        if (val === "") return onChange(undefined);
        const n = Number(val);
        onChange(isNaN(n) ? undefined : n);
      }}
    />
  </label>
);

export default function App() {
  const [inputs, setInputs] = useState({
    // Streaming
    streams: undefined as number | undefined,
    saves: undefined as number | undefined,
    earlySkips: undefined as number | undefined,
    fullPlays: undefined as number | undefined,
    listeners: undefined as number | undefined,
    newFollowers: undefined as number | undefined,
    revenueFromStreams: undefined as number | undefined,

    // Social
    videoViews: undefined as number | undefined,
    avgWatchSec: undefined as number | undefined,
    videoLengthSec: undefined as number | undefined,
    linkViews: undefined as number | undefined,
    linkClicks: undefined as number | undefined,

    // Live & Merch
    capacity: undefined as number | undefined,
    ticketsSold: undefined as number | undefined,
    attendees: undefined as number | undefined,
    merchBuyers: undefined as number | undefined,
    aov: undefined as number | undefined,

    // Finance
    adSpend: undefined as number | undefined,
    adRevenue: undefined as number | undefined,
    marketingSpend: undefined as number | undefined,
    newFans: undefined as number | undefined,
    totalSpend: undefined as number | undefined,
    monthlyNetRevenue: undefined as number | undefined,
  });

  const reset = () => setInputs({
    streams: undefined,
    saves: undefined,
    earlySkips: undefined,
    fullPlays: undefined,
    listeners: undefined,
    newFollowers: undefined,
    revenueFromStreams: undefined,
    videoViews: undefined,
    avgWatchSec: undefined,
    videoLengthSec: undefined,
    linkViews: undefined,
    linkClicks: undefined,
    capacity: undefined,
    ticketsSold: undefined,
    attendees: undefined,
    merchBuyers: undefined,
    aov: undefined,
    adSpend: undefined,
    adRevenue: undefined,
    marketingSpend: undefined,
    newFans: undefined,
    totalSpend: undefined,
    monthlyNetRevenue: undefined,
  });

  // --- Spotify CSV Import ---
  function findColKey(row: Record<string, any>, patterns: RegExp[]) {
    const keys = Object.keys(row || {});
    for (const pat of patterns) {
      const match = keys.find(k => pat.test(k.toLowerCase()));
      if (match) return match;
    }
    return null;
  }

  function parseSpotifyCSV(file: File) {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const rows = res.data?.filter(Boolean) || [];
        if (!rows.length) {
          alert("No rows found in CSV.");
          return;
        }
        const first = rows[0] || {};
        const streamKey = findColKey(first, [/^streams?$/, /total.*streams?/, /plays?/, /total plays?/]) || "";
        const saveKey = findColKey(first, [/^saves?$/, /save count/, /total.*saves?/]) || "";
        if (!streamKey && !saveKey) {
          alert("Couldn't find 'Streams' or 'Saves' columns. Tip: export the Songs report with those headers.");
          return;
        }
        let streams = 0;
        let saves = 0;
        for (const r of rows) {
          if (streamKey && r[streamKey]) {
            const v = Number(String(r[streamKey]).replace(/[, ]/g, ""));
            if (!Number.isNaN(v)) streams += v;
          }
          if (saveKey && r[saveKey]) {
            const v = Number(String(r[saveKey]).replace(/[, ]/g, ""));
            if (!Number.isNaN(v)) saves += v;
          }
        }
        setInputs((s) => ({
          ...s,
          streams: streams || s.streams,
          saves: saves || s.saves,
        }));
        const msgs: string[] = [];
        if (streams) msgs.push(`Streams: ${streams.toLocaleString()}`);
        if (saves) msgs.push(`Saves: ${saves.toLocaleString()}`);
        alert(`Imported from Spotify CSV\n${msgs.join("\n") || "No numeric values found."}`);
      },
      error: (err) => {
        console.error(err);
        alert("CSV parse error. Check the file and try again.");
      },
    });
  }

  const kpis = useMemo(() => {
    const saveRate = pct(inputs.saves ?? 0, inputs.streams ?? 0);
    const skipRate = pct(inputs.earlySkips ?? 0, inputs.streams ?? 0);
    const completionRate = pct(inputs.fullPlays ?? 0, inputs.streams ?? 0);
    const listenerToFollower = pct(inputs.newFollowers ?? 0, inputs.listeners ?? 0);
    const rpm = perThousand(inputs.revenueFromStreams ?? 0, inputs.streams ?? 0);

    const watchPct = pct(inputs.avgWatchSec ?? 0, inputs.videoLengthSec ?? 0);
    const ctr = pct(inputs.linkClicks ?? 0, inputs.linkViews ?? 0);

    const sellThrough = pct(inputs.ticketsSold ?? 0, inputs.capacity ?? 0);
    const merchConversion = pct(inputs.merchBuyers ?? 0, inputs.attendees ?? 0);

    const roas = inputs.adSpend && inputs.adSpend > 0 && inputs.adRevenue != null
      ? (inputs.adRevenue / inputs.adSpend)
      : null;
    const cac = inputs.marketingSpend && inputs.newFans
      ? (inputs.newFans > 0 ? inputs.marketingSpend / inputs.newFans : null)
      : null;
    const paybackMonths = inputs.totalSpend && inputs.monthlyNetRevenue
      ? (inputs.monthlyNetRevenue > 0 ? inputs.totalSpend / inputs.monthlyNetRevenue : null)
      : null;

    return { saveRate, skipRate, completionRate, listenerToFollower, rpm, watchPct, ctr, sellThrough, merchConversion, roas, cac, paybackMonths };
  }, [inputs]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-indigo-50 to-white dark:from-zinc-950 dark:to-zinc-900 text-zinc-900 dark:text-zinc-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <Calculator className="w-7 h-7" /> Music KPI Calculator
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Enter your raw numbers. The scoreboards update instantly.</p>
          </div>
          <div className="flex gap-2">
            <label className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 cursor-pointer">
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) parseSpotifyCSV(file);
                  e.currentTarget.value = "";
                }}
              />
              Import Spotify CSV
            </label>
            <button onClick={reset} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700">
              <RefreshCw className="w-4 h-4" /> Reset
            </button>
          </div>
        </header>

        {/* Streaming */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card title="Streaming Inputs" icon={<Disc3 className="w-5 h-5" />}>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput label="Plays/Streams" value={inputs.streams} onChange={(v)=>setInputs(s=>({...s, streams: v}))} />
              <NumberInput label="Saves" value={inputs.saves} onChange={(v)=>setInputs(s=>({...s, saves: v}))} />
              <NumberInput label="Early Skips (<30s)" value={inputs.earlySkips} onChange={(v)=>setInputs(s=>({...s, earlySkips: v}))} />
              <NumberInput label="Full Plays (completed)" value={inputs.fullPlays} onChange={(v)=>setInputs(s=>({...s, fullPlays: v}))} />
              <NumberInput label="Monthly Listeners" value={inputs.listeners} onChange={(v)=>setInputs(s=>({...s, listeners: v}))} />
              <NumberInput label="New Followers" value={inputs.newFollowers} onChange={(v)=>setInputs(s=>({...s, newFollowers: v}))} />
              <NumberInput label="Revenue from Streams ($)" step={0.01} value={inputs.revenueFromStreams} onChange={(v)=>setInputs(s=>({...s, revenueFromStreams: v}))} />
            </div>
          </Card>
          <Card title="Streaming KPIs" icon={<TrendingUp className="w-5 h-5" />}>
            <Row label="Save rate (saves ÷ plays)" value={fmtPct(kpis.saveRate)} hint="Higher = more people want it in their library" />
            <Row label="Early skip rate (<30s)" value={fmtPct(kpis.skipRate)} hint="Lower = better intro/hook" />
            <Row label="Completion rate (100% plays)" value={fmtPct(kpis.completionRate)} hint="Higher = song keeps attention" />
            <Row label="Listeners → Followers" value={fmtPct(kpis.listenerToFollower)} hint="Higher = casuals turning into fans" />
            <Row label="RPM ($ per 1,000 plays)" value={kpis.rpm == null ? "—" : `$${fmtNum(kpis.rpm)}`} hint="Rough revenue per 1,000 plays" />
          </Card>
        </section>

        {/* Social */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card title="Social & Content Inputs" icon={<LinkIcon className="w-5 h-5" />}>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput label="Video Views" value={inputs.videoViews} onChange={(v)=>setInputs(s=>({...s, videoViews: v}))} />
              <NumberInput label="Avg Watch (sec)" step={0.1} value={inputs.avgWatchSec} onChange={(v)=>setInputs(s=>({...s, avgWatchSec: v}))} />
              <NumberInput label="Video Length (sec)" step={0.1} value={inputs.videoLengthSec} onChange={(v)=>setInputs(s=>({...s, videoLengthSec: v}))} />
              <NumberInput label="Link Views" value={inputs.linkViews} onChange={(v)=>setInputs(s=>({...s, linkViews: v}))} />
              <NumberInput label="Link Clicks" value={inputs.linkClicks} onChange={(v)=>setInputs(s=>({...s, linkClicks: v}))} />
            </div>
          </Card>
          <Card title="Social KPIs" icon={<TrendingUp className="w-5 h-5" />}>
            <Row label="Watch % (avg ÷ length)" value={fmtPct(kpis.watchPct)} hint="Higher = stickier video" />
            <Row label="CTR (clicks ÷ views)" value={fmtPct(kpis.ctr)} hint="Higher = stronger call to action" />
          </Card>
        </section>

        {/* Live & Merch */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card title="Live & Merch Inputs" icon={<Ticket className="w-5 h-5" />}>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput label="Venue Capacity" value={inputs.capacity} onChange={(v)=>setInputs(s=>({...s, capacity: v}))} />
              <NumberInput label="Tickets Sold" value={inputs.ticketsSold} onChange={(v)=>setInputs(s=>({...s, ticketsSold: v}))} />
              <NumberInput label="Attendees" value={inputs.attendees} onChange={(v)=>setInputs(s=>({...s, attendees: v}))} />
              <NumberInput label="Merch Buyers" value={inputs.merchBuyers} onChange={(v)=>setInputs(s=>({...s, merchBuyers: v}))} />
              <NumberInput label="Avg Order Value ($)" step={0.01} value={inputs.aov} onChange={(v)=>setInputs(s=>({...s, aov: v}))} />
            </div>
          </Card>
          <Card title="Live & Merch KPIs" icon={<Shirt className="w-5 h-5" />}>
            <Row label="Ticket sell-through" value={fmtPct(kpis.sellThrough)} hint="Of room filled" />
            <Row label="Merch conversion (buyers ÷ attendees)" value={fmtPct(kpis.merchConversion)} />
            <Row label="Est. Merch Revenue" value={inputs.aov && inputs.merchBuyers ? `$${fmtNum(inputs.aov * inputs.merchBuyers)}` : "—"} />
          </Card>
        </section>

        {/* Finance */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card title="Finance Inputs" icon={<DollarSign className="w-5 h-5" />}>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput label="Ad Spend ($)" step={0.01} value={inputs.adSpend} onChange={(v)=>setInputs(s=>({...s, adSpend: v}))} />
              <NumberInput label="Revenue from Ads ($)" step={0.01} value={inputs.adRevenue} onChange={(v)=>setInputs(s=>({...s, adRevenue: v}))} />
              <NumberInput label="Marketing Spend ($)" step={0.01} value={inputs.marketingSpend} onChange={(v)=>setInputs(s=>({...s, marketingSpend: v}))} />
              <NumberInput label="New Fans (email/text)" value={inputs.newFans} onChange={(v)=>setInputs(s=>({...s, newFans: v}))} />
              <NumberInput label="Total Spend to Recoup ($)" step={0.01} value={inputs.totalSpend} onChange={(v)=>setInputs(s=>({...s, totalSpend: v}))} />
              <NumberInput label="Avg Monthly Net Revenue ($)" step={0.01} value={inputs.monthlyNetRevenue} onChange={(v)=>setInputs(s=>({...s, monthlyNetRevenue: v}))} />
            </div>
          </Card>
          <Card title="Finance KPIs" icon={<TrendingUp className="w-5 h-5" />}>
            <Row label="ROAS (revenue ÷ ad spend)" value={kpis.roas == null ? "—" : fmtNum(kpis.roas)} hint=">1.0 means ads made more than they cost" />
            <Row label="CAC (spend ÷ new fans)" value={kpis.cac == null ? "—" : `$${fmtNum(kpis.cac)}`} hint="Cost to acquire one fan" />
            <Row label="Payback time (months)" value={kpis.paybackMonths == null ? "—" : fmtNum(kpis.paybackMonths)} hint="Months to earn back spend" />
          </Card>
        </section>

        <footer className="text-xs text-zinc-500">
          <p className="mb-1">Tips: Use Spotify for Artists/Apple Music for Artists exports for streams, saves, listeners. Use Linkfire/Feature.fm/Hypeddit for link views & clicks. Ticketing & POS for live/merch.</p>
          <p className="">This calculator stays on your device—no data is uploaded.</p>
        </footer>
      </div>
    </div>
  );
}
