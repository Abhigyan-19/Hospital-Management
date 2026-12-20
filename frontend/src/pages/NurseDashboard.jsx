import { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, ClipboardPlus, HeartPulse, Thermometer } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_REQUESTS = [
  { id: 1, patient: 'Maya Iyer', room: 'ICU-101 · Bed 1', type: 'PAIN', detail: 'Reports mild post-op chest discomfort', raisedAt: '10 min ago', status: 'OPEN' },
  { id: 2, patient: 'Rohan Sharma', room: 'GEN-204 · Bed 3', type: 'FOOD_NOT_DELIVERED', detail: 'Evening renal diet tray delayed', raisedAt: '24 min ago', status: 'OPEN' },
  { id: 3, patient: 'Leela Nair', room: 'ICU-102 · Bed 2', type: 'FALL', detail: 'Bed rail check completed after assist call', raisedAt: '1 hr ago', status: 'RESOLVED' },
];

const INITIAL_VITALS = [
  { id: 101, patient: 'Maya Iyer', room: 'ICU-101 · Bed 1', bp: '124/78', temp: '37.0°C', pulse: 76, spo2: 98, recordedAt: '09:40' },
  { id: 102, patient: 'Rohan Sharma', room: 'GEN-204 · Bed 3', bp: '132/84', temp: '37.4°C', pulse: 84, spo2: 96, recordedAt: '09:15' },
  { id: 103, patient: 'Leela Nair', room: 'ICU-102 · Bed 2', bp: '118/74', temp: '36.8°C', pulse: 72, spo2: 99, recordedAt: '08:55' },
];

const typeTone = { FALL: 'danger', PAIN: 'warning', FOOD_NOT_DELIVERED: 'info', OTHER: 'default' };

export default function NurseDashboard() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [vitals, setVitals] = useState(INITIAL_VITALS);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ patient: 'Maya Iyer', room: 'ICU-101 · Bed 1', bp: '', temp: '', pulse: '', spo2: '' });

  const resolveRequest = (id) => {
    setRequests((prev) => prev.map((req) => (req.id === id ? { ...req, status: 'RESOLVED' } : req)));
    toast.success('Patient request marked as resolved.');
  };

  const logVitals = (e) => {
    e.preventDefault();
    if (!form.bp || !form.pulse || !form.spo2) {
      return toast.error('Please enter BP, pulse, and SpO₂.');
    }
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setVitals((prev) => [
      {
        id: Date.now(),
        patient: form.patient,
        room: form.room,
        bp: form.bp,
        temp: form.temp ? `${form.temp}°C` : '36.8°C',
        pulse: Number(form.pulse),
        spo2: Number(form.spo2),
        recordedAt: now,
      },
      ...prev,
    ]);
    setModalOpen(false);
    setForm({ patient: 'Maya Iyer', room: 'ICU-101 · Bed 1', bp: '', temp: '', pulse: '', spo2: '' });
    toast.success('Patient vitals logged to nursing chart.');
  };

  const openCount = requests.filter((r) => r.status === 'OPEN').length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-teal-700">Inpatient Nursing Station</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Shift Dashboard &amp; Vitals</h2>
          <p className="mt-1.5 text-sm text-navy-700">Monitor assigned beds, log bedside vitals, and respond to inpatient alerts.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <ClipboardPlus size={18} aria-hidden="true" />
          Log Vitals
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><HeartPulse size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Assigned Patients</p><p className="mt-1 text-2xl font-extrabold">{vitals.length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-warning"><AlertTriangle size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Open Alerts</p><p className="mt-1 text-2xl font-extrabold text-warning">{openCount}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-success"><CheckCircle2 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Current Shift</p><p className="mt-1 text-2xl font-extrabold">Morning</p></div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card>
          <div className="flex items-center justify-between border-b border-navy-100 pb-4">
            <div className="flex items-center gap-2.5">
              <Activity size={20} className="text-teal-700" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold">Recent Bedside Vitals</h3>
            </div>
            <span className="text-xs font-semibold text-navy-500">Real-time chart</span>
          </div>
          <div className="responsive-table mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                  <th className="py-3 pr-3">Patient</th>
                  <th className="py-3 px-2">BP</th>
                  <th className="py-3 px-2">Temp</th>
                  <th className="py-3 px-2">Pulse</th>
                  <th className="py-3 px-2">SpO₂</th>
                  <th className="py-3 pl-2 text-right">Time</th>
                </tr>
              </thead>
              <tbody>
                {vitals.map((v) => (
                  <tr key={v.id} className="border-b border-navy-100/80 last:border-0">
                    <td data-label="Patient" className="py-3.5 pr-3">
                      <p className="font-bold text-ink">{v.patient}</p>
                      <p className="text-xs text-navy-500">{v.room}</p>
                    </td>
                    <td data-label="BP" className="py-3.5 px-2 font-semibold">{v.bp}</td>
                    <td data-label="Temp" className="py-3.5 px-2">{v.temp}</td>
                    <td data-label="Pulse" className="py-3.5 px-2">{v.pulse} bpm</td>
                    <td data-label="SpO₂" className="py-3.5 px-2">
                      <Badge tone={v.spo2 < 95 ? 'danger' : 'success'}>{v.spo2}%</Badge>
                    </td>
                    <td data-label="Time" className="py-3.5 pl-2 text-right text-xs font-semibold text-navy-500">{v.recordedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5 border-b border-navy-100 pb-4">
            <Thermometer size={20} className="text-teal-700" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold">Inpatient Requests</h3>
          </div>
          <div className="mt-4 space-y-3">
            {requests.map((req) => (
              <div key={req.id} className="rounded-xl border border-navy-100 bg-navy-50/40 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-ink">{req.patient}</p>
                    <p className="text-xs text-navy-500">{req.room} · {req.raisedAt}</p>
                  </div>
                  <Badge tone={typeTone[req.type] || 'info'}>{req.type.replaceAll('_', ' ')}</Badge>
                </div>
                <p className="mt-2 text-sm text-navy-700">{req.detail}</p>
                <div className="mt-3 flex items-center justify-between">
                  <Badge tone={req.status === 'OPEN' ? 'warning' : 'success'}>{req.status}</Badge>
                  {req.status === 'OPEN' && (
                    <Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => resolveRequest(req.id)}>
                      Mark Resolved
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={modalOpen} title="Log Bedside Vitals" onClose={() => setModalOpen(false)}>
        <form onSubmit={logVitals} className="space-y-4">
          <Input label="Patient Name" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required />
          <Input label="Room & Bed" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Blood Pressure (mmHg)" placeholder="120/80" value={form.bp} onChange={(e) => setForm({ ...form, bp: e.target.value })} required />
            <Input label="Temperature (°C)" type="number" step="0.1" placeholder="36.8" value={form.temp} onChange={(e) => setForm({ ...form, temp: e.target.value })} />
            <Input label="Pulse (bpm)" type="number" placeholder="76" value={form.pulse} onChange={(e) => setForm({ ...form, pulse: e.target.value })} required />
            <Input label="SpO₂ (%)" type="number" min="50" max="100" placeholder="98" value={form.spo2} onChange={(e) => setForm({ ...form, spo2: e.target.value })} required />
          </div>
          <Button type="submit" className="w-full">Save Vitals Entry</Button>
        </form>
      </Modal>
    </div>
  );
}
