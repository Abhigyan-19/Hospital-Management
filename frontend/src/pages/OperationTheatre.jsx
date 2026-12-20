import { useState } from 'react';
import { CalendarClock, CheckCircle2, Plus, Scissors } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_SURGERIES = [
  { id: 'OT-301', theatre: 'OT-1 (Cardiac)', patient: 'Arjun Patel', procedure: 'Coronary Angiography & Stent', surgeon: 'Dr. Anika Sharma', time: '09:30 AM', status: 'IN_SURGERY' },
  { id: 'OT-302', theatre: 'OT-2 (Ortho)', patient: 'Rohan Sharma', procedure: 'Arthroscopic ACL Reconstruction', surgeon: 'Dr. Kabir Menon', time: '11:00 AM', status: 'PRE_OP' },
  { id: 'OT-303', theatre: 'OT-3 (Neuro)', patient: 'Elena Morales', procedure: 'Microvascular Decompression', surgeon: 'Dr. Viktor Petrov', time: '01:30 PM', status: 'SCHEDULED' },
  { id: 'OT-304', theatre: 'OT-4 (General)', patient: 'Leela Nair', procedure: 'Laparoscopic Cholecystectomy', surgeon: 'Dr. Priya Rao', time: '07:30 AM', status: 'RECOVERY' },
];

const FLOW = ['SCHEDULED', 'PRE_OP', 'IN_SURGERY', 'RECOVERY', 'COMPLETED'];
const STATUS_TONE = { SCHEDULED: 'default', PRE_OP: 'warning', IN_SURGERY: 'danger', RECOVERY: 'info', COMPLETED: 'success' };

export default function OperationTheatre() {
  const [cases, setCases] = useState(INITIAL_SURGERIES);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ theatre: 'OT-1 (Cardiac)', patient: '', procedure: '', surgeon: '', time: '' });

  const advance = (id) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = FLOW[Math.min(FLOW.indexOf(c.status) + 1, FLOW.length - 1)];
        return { ...c, status: next };
      }),
    );
    toast.success('Surgery workflow status updated.');
  };

  const addCase = (e) => {
    e.preventDefault();
    if (!form.patient.trim() || !form.procedure.trim()) return toast.error('Patient and procedure are required.');
    setCases((prev) => [
      { id: `OT-${305 + prev.length}`, theatre: form.theatre, patient: form.patient.trim(), procedure: form.procedure.trim(), surgeon: form.surgeon.trim() || 'On-Call Surgeon', time: form.time || '03:00 PM', status: 'SCHEDULED' },
      ...prev,
    ]);
    setOpen(false);
    setForm({ theatre: 'OT-1 (Cardiac)', patient: '', procedure: '', surgeon: '', time: '' });
    toast.success('Operation theatre slot booked.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-teal-700">Surgical Operations</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Operation Theatre (OT) Scheduling</h2>
          <p className="mt-1.5 text-sm text-navy-700">Manage theatre suites, pre-op readiness, live surgery tracking, and post-op recovery.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} aria-hidden="true" />
          Schedule Surgery
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-danger"><Scissors size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">In Surgery Now</p><p className="mt-1 text-2xl font-extrabold text-danger">{cases.filter((c) => c.status === 'IN_SURGERY').length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-warning"><CalendarClock size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Scheduled / Pre-Op</p><p className="mt-1 text-2xl font-extrabold">{cases.filter((c) => ['SCHEDULED', 'PRE_OP'].includes(c.status)).length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-success"><CheckCircle2 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Recovery / Done</p><p className="mt-1 text-2xl font-extrabold text-success">{cases.filter((c) => ['RECOVERY', 'COMPLETED'].includes(c.status)).length}</p></div>
        </Card>
      </div>

      <Card>
        <div className="responsive-table overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                <th className="py-3 pr-3">Case</th>
                <th className="py-3 px-2">Theatre</th>
                <th className="py-3 px-2">Patient</th>
                <th className="py-3 px-2">Procedure</th>
                <th className="py-3 px-2">Lead Surgeon</th>
                <th className="py-3 px-2">Time</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 pl-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id} className="border-b border-navy-100/80 last:border-0">
                  <td data-label="Case" className="py-3.5 pr-3 font-bold text-teal-700">{c.id}</td>
                  <td data-label="Theatre" className="py-3.5 px-2 font-semibold">{c.theatre}</td>
                  <td data-label="Patient" className="py-3.5 px-2 font-semibold">{c.patient}</td>
                  <td data-label="Procedure" className="py-3.5 px-2 text-navy-700">{c.procedure}</td>
                  <td data-label="Surgeon" className="py-3.5 px-2 text-navy-700">{c.surgeon}</td>
                  <td data-label="Time" className="py-3.5 px-2 font-semibold">{c.time}</td>
                  <td data-label="Status" className="py-3.5 px-2"><Badge tone={STATUS_TONE[c.status]}>{c.status.replaceAll('_', ' ')}</Badge></td>
                  <td data-label="Action" className="py-3.5 pl-2 text-right">
                    {c.status !== 'COMPLETED' && (
                      <Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => advance(c.id)}>Advance</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Schedule Surgical Procedure" onClose={() => setOpen(false)}>
        <form onSubmit={addCase} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-ink">Operating Theatre</span>
            <select value={form.theatre} onChange={(e) => setForm({ ...form, theatre: e.target.value })} className="min-h-11 w-full rounded-lg border border-navy-200 bg-white px-3 text-sm font-semibold text-ink">
              <option>OT-1 (Cardiac)</option>
              <option>OT-2 (Ortho)</option>
              <option>OT-3 (Neuro)</option>
              <option>OT-4 (General)</option>
            </select>
          </label>
          <Input label="Patient Name" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required />
          <Input label="Procedure" value={form.procedure} onChange={(e) => setForm({ ...form, procedure: e.target.value })} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Lead Surgeon" value={form.surgeon} onChange={(e) => setForm({ ...form, surgeon: e.target.value })} />
            <Input label="Scheduled Time" placeholder="02:30 PM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </div>
          <Button type="submit" className="w-full">Confirm OT Booking</Button>
        </form>
      </Modal>
    </div>
  );
}
