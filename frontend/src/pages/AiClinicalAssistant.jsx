import { useMemo, useState } from 'react';
import { AlertTriangle, BrainCircuit, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Input } from '../components/ui';

const INTERACTIONS = [
  { pair: ['warfarin', 'aspirin'], severity: 'HIGH', detail: 'Increased risk of major bleeding. Monitor INR closely or consider alternative antiplatelet.' },
  { pair: ['metformin', 'contrast'], severity: 'HIGH', detail: 'Risk of lactic acidosis. Hold metformin 48h after iodinated contrast if eGFR < 45.' },
  { pair: ['amoxicillin', 'methotrexate'], severity: 'MODERATE', detail: 'Penicillins may decrease renal clearance of methotrexate, increasing toxicity.' },
  { pair: ['amlodipine', 'simvastatin'], severity: 'MODERATE', detail: 'Limit simvastatin to 20mg/day to reduce risk of myopathy.' },
  { pair: ['lisinopril', 'spironolactone'], severity: 'MODERATE', detail: 'Additive hyperkalemia risk. Monitor serum potassium and renal function.' },
];

function computeNews2({ rr, spo2, sbp, pulse, temp }) {
  let score = 0;
  if (rr <= 8 || rr >= 25) score += 3;
  else if (rr >= 21) score += 2;
  else if (rr <= 11) score += 1;

  if (spo2 <= 91) score += 3;
  else if (spo2 <= 93) score += 2;
  else if (spo2 <= 95) score += 1;

  if (sbp <= 90 || sbp >= 220) score += 3;
  else if (sbp <= 100) score += 2;
  else if (sbp <= 110) score += 1;

  if (pulse <= 40 || pulse >= 131) score += 3;
  else if (pulse >= 111) score += 2;
  else if (pulse <= 50 || pulse >= 91) score += 1;

  if (temp <= 35.0) score += 3;
  else if (temp >= 39.1) score += 2;
  else if (temp <= 36.0 || temp >= 38.1) score += 1;

  return score;
}

export default function AiClinicalAssistant() {
  const [vitals, setVitals] = useState({ rr: 16, spo2: 97, sbp: 122, pulse: 78, temp: 36.9 });
  const [medA, setMedA] = useState('Warfarin');
  const [medB, setMedB] = useState('Aspirin');
  const [soapInput, setSoapInput] = useState('58yo male presenting with intermittent substernal chest discomfort on exertion for 3 days. BP 138/86, HR 88, SpO2 97%.');
  const [summary, setSummary] = useState('');

  const news2 = useMemo(() => computeNews2(vitals), [vitals]);
  const risk =
    news2 >= 7
      ? { label: 'HIGH RISK · Immediate Response', tone: 'danger', advice: 'Escalate immediately to ICU/Rapid Response Team. Initiate sepsis/shock protocol.' }
      : news2 >= 5
      ? { label: 'MEDIUM RISK · Urgent Review', tone: 'warning', advice: 'Urgent bedside review by attending physician within 30 minutes and continuous monitoring.' }
      : { label: 'LOW RISK · Routine Monitoring', tone: 'success', advice: 'Continue standard ward observations every 4–6 hours.' };

  const interaction = useMemo(() => {
    const a = medA.trim().toLowerCase();
    const b = medB.trim().toLowerCase();
    return INTERACTIONS.find(
      (item) => (a.includes(item.pair[0]) && b.includes(item.pair[1])) || (a.includes(item.pair[1]) && b.includes(item.pair[0])),
    );
  }, [medA, medB]);

  const generateSoap = () => {
    setSummary(
      `S: ${soapInput}\nO: NEWS2=${news2} (${risk.label}); HR ${vitals.pulse} bpm, BP ${vitals.sbp} mmHg systolic, SpO₂ ${vitals.spo2}%, Temp ${vitals.temp}°C, RR ${vitals.rr}/min.\nA: Clinical risk stratification completed. ${interaction ? `Interaction alert: ${medA} + ${medB} (${interaction.severity}).` : 'No major drug interaction flagged in active pair.'}\nP: Order serial vitals, baseline metabolic & cardiac panel, and reconcile active prescriptions prior to discharge.`,
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
          <Sparkles size={16} aria-hidden="true" /> Clinical Intelligence
        </p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">AI Clinical Decision Support (CDS)</h2>
        <p className="mt-1.5 text-sm text-navy-700">
          Real-time NEWS2 deterioration scoring, drug-drug interaction screening, and structured SOAP note drafting.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-navy-100 pb-4">
            <div className="flex items-center gap-2.5">
              <BrainCircuit size={21} className="text-teal-700" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold">NEWS2 Early-Warning Score</h3>
            </div>
            <Badge tone={risk.tone}>Score: {news2}</Badge>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Input label="Resp. Rate (/min)" type="number" value={vitals.rr} onChange={(e) => setVitals({ ...vitals, rr: Number(e.target.value) })} />
            <Input label="SpO₂ (%)" type="number" value={vitals.spo2} onChange={(e) => setVitals({ ...vitals, spo2: Number(e.target.value) })} />
            <Input label="Systolic BP (mmHg)" type="number" value={vitals.sbp} onChange={(e) => setVitals({ ...vitals, sbp: Number(e.target.value) })} />
            <Input label="Pulse (bpm)" type="number" value={vitals.pulse} onChange={(e) => setVitals({ ...vitals, pulse: Number(e.target.value) })} />
            <Input label="Temp (°C)" type="number" step="0.1" value={vitals.temp} onChange={(e) => setVitals({ ...vitals, temp: Number(e.target.value) })} />
          </div>
          <div className="mt-5 rounded-xl border border-navy-100 bg-navy-50/60 p-4">
            <p className="text-sm font-extrabold text-ink">{risk.label}</p>
            <p className="mt-1 text-xs leading-relaxed text-navy-700">{risk.advice}</p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 border-b border-navy-100 pb-4">
              <ShieldAlert size={21} className="text-teal-700" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold">Drug-Drug Interaction Checker</h3>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input label="Medication A" value={medA} onChange={(e) => setMedA(e.target.value)} placeholder="e.g. Warfarin" />
              <Input label="Medication B" value={medB} onChange={(e) => setMedB(e.target.value)} placeholder="e.g. Aspirin" />
            </div>
            <div className="mt-5">
              {interaction ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-danger" aria-hidden="true" />
                    <span className="text-sm font-extrabold text-danger">{interaction.severity} INTERACTION</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-red-900">{interaction.detail}</p>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-success" aria-hidden="true" />
                    <span className="text-sm font-bold text-success">No major interaction found in rule set</span>
                  </div>
                  <p className="mt-1 text-xs text-emerald-900">Try pairs like Warfarin + Aspirin, Metformin + Contrast, or Lisinopril + Spironolactone.</p>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col justify-between gap-3 border-b border-navy-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-bold">Smart SOAP Note Draft Generator</h3>
            <p className="text-xs text-navy-500">Combines clinical notes, NEWS2 risk score, and interaction alerts.</p>
          </div>
          <Button onClick={generateSoap}>
            <Sparkles size={16} aria-hidden="true" /> Generate SOAP Draft
          </Button>
        </div>
        <textarea
          rows={3}
          value={soapInput}
          onChange={(e) => setSoapInput(e.target.value)}
          className="mt-4 w-full rounded-xl border border-navy-200 bg-white p-3 text-sm text-ink outline-none focus:border-teal-600"
        />
        {summary && (
          <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-teal-100 bg-teal-50/60 p-4 font-sans text-xs leading-relaxed text-ink">
            {summary}
          </pre>
        )}
      </Card>
    </div>
  );
}
