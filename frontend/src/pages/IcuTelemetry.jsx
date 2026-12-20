import { useEffect, useState } from 'react';
import { Activity, Database, HeartPulse, Thermometer } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge, Card } from '../components/ui';

const BEDS = [
  { id: 'ICU-101 · Bed 1', patient: 'Maya Iyer', baseHr: 78, baseSpo2: 98, baseTemp: 36.9 },
  { id: 'ICU-102 · Bed 2', patient: 'Arjun Patel', baseHr: 96, baseSpo2: 94, baseTemp: 37.8 },
  { id: 'ICU-103 · Bed 1', patient: 'Leela Nair', baseHr: 72, baseSpo2: 99, baseTemp: 36.7 },
];

function makeInitialSeries(bed) {
  return Array.from({ length: 12 }, (_, idx) => ({
    time: `-${(12 - idx) * 5}s`,
    hr: bed.baseHr + Math.round(Math.sin(idx) * 3),
    spo2: Math.min(100, bed.baseSpo2 + (idx % 3 === 0 ? 0 : 1) - 1),
    temp: Number((bed.baseTemp + Math.cos(idx) * 0.1).toFixed(1)),
  }));
}

export default function IcuTelemetry() {
  const [selected, setSelected] = useState(BEDS[0]);
  const [series, setSeries] = useState(() => makeInitialSeries(BEDS[0]));

  useEffect(() => {
    setSeries(makeInitialSeries(selected));
    const timer = setInterval(() => {
      setSeries((prev) => {
        const nextTick = new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' });
        const nextHr = selected.baseHr + Math.round((Math.random() - 0.5) * 8);
        const nextSpo2 = Math.min(100, Math.max(88, selected.baseSpo2 + Math.round((Math.random() - 0.5) * 2)));
        const nextTemp = Number((selected.baseTemp + (Math.random() - 0.5) * 0.2).toFixed(1));
        return [...prev.slice(1), { time: nextTick, hr: nextHr, spo2: nextSpo2, temp: nextTemp }];
      });
    }, 2500);
    return () => clearInterval(timer);
  }, [selected]);

  const latest = series[series.length - 1] || { hr: 0, spo2: 0, temp: 0 };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
            <Database size={16} aria-hidden="true" /> TDengine-Ready Time-Series Stream
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">ICU Telemetry &amp; Remote Monitoring</h2>
          <p className="mt-1.5 text-sm text-navy-700">
            Continuous bedside vitals stream designed for the <code className="rounded bg-navy-100 px-1.5 py-0.5 text-xs font-bold">icu_vitals</code> TDengine super table.
          </p>
        </div>
        <select
          value={selected.id}
          onChange={(e) => setSelected(BEDS.find((b) => b.id === e.target.value) || BEDS[0])}
          aria-label="Select ICU bed"
          className="min-h-11 rounded-xl border border-navy-200 bg-white px-4 text-sm font-bold text-ink"
        >
          {BEDS.map((b) => (
            <option key={b.id} value={b.id}>{b.id} — {b.patient}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-navy-500">Heart Rate</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-ink">{latest.hr} <span className="text-sm font-semibold text-navy-500">bpm</span></p>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-danger"><HeartPulse size={24} /></span>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-navy-500">SpO₂ Saturation</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="font-display text-3xl font-extrabold text-ink">{latest.spo2}%</p>
              <Badge tone={latest.spo2 < 95 ? 'danger' : 'success'}>{latest.spo2 < 95 ? 'Low' : 'Normal'}</Badge>
            </div>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Activity size={24} /></span>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-navy-500">Core Temperature</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-ink">{latest.temp}°C</p>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-warning"><Thermometer size={24} /></span>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-display text-lg font-bold">Heart Rate Trend (bpm)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e1ebf1" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis domain={[55, 115]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="hr" stroke="#b93b3b" strokeWidth={2.5} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="mb-4 font-display text-lg font-bold">SpO₂ Trend (%)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e1ebf1" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis domain={[88, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="spo2" stroke="#0f736b" strokeWidth={2.5} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
