import { useState } from 'react';
import { Ambulance, Clock3, Plus, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const ESI_META = {
  1: { label: 'ESI-1 Resuscitation', tone: 'danger' },
  2: { label: 'ESI-2 Emergent', tone: 'danger' },
  3: { label: 'ESI-3 Urgent', tone: 'warning' },
  4: { label: 'ESI-4 Less Urgent', tone: 'info' },
  5: { label: 'ESI-5 Non-Urgent', tone: 'success' },
};

const INITIAL_QUEUE = [
  { id: 'ER-401', patient: 'Arjun Patel', age: 58, complaint: 'Acute chest tightness & diaphoresis', esi: 1, waitMins: 2, status: 'IN_BAY', bay: 'Trauma Bay 1' },
  { id: 'ER-402', patient: 'Sofia Alvarez', age: 34, complaint: 'Compound wrist fracture after fall', esi: 3, waitMins: 18, status: 'WAITING', bay: 'Pending' },
  { id: 'ER-403', patient: 'Daniel Kim', age: 7, complaint: 'Persistent fever (39.4°C) & cough', esi: 3, waitMins: 26, status: 'TRIAGED', bay: 'Paeds Bay 2' },
  { id: 'ER-404', patient: 'Meera Nair', age: 41, complaint: 'Minor ankle sprain', esi: 4, waitMins: 42, status: 'WAITING', bay: 'Pending' },
];

export default function EmergencyTriage() {
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patient: '', age: '', complaint: '', esi: '3' });

  const sorted = [...queue].sort((a, b) => a.esi - b.esi || b.waitMins - a.waitMins);

  const addPatient = (e) => {
    e.preventDefault();
    if (!form.patient.trim() || !form.complaint.trim()) {
      return toast.error('Patient name and chief complaint are required.');
    }
    const next = {
      id: `ER-${405 + queue.length}`,
      patient: form.patient.trim(),
      age: Number(form.age || 0),
      complaint: form.complaint.trim(),
      esi: Number(form.esi),
      waitMins: 0,
      status: Number(form.esi) <= 2 ? 'IN_BAY' : 'WAITING',
      bay: Number(form.esi) <= 2 ? 'Trauma Bay 2' : 'Pending',
    };
    setQueue((prev) => [next, ...prev]);
    setOpen(false);
    setForm({ patient: '', age: '', complaint: '', esi: '3' });
    toast.success(`Patient triaged at ${ESI_META[next.esi].label}.`);
  };

  const advanceStatus = (id) => {
    setQueue((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = item.status === 'WAITING' ? 'TRIAGED' : item.status === 'TRIAGED' ? 'IN_BAY' : 'ADMITTED';
        return { ...item, status: nextStatus, bay: nextStatus === 'IN_BAY' ? 'Trauma Bay 3' : item.bay };
      }),
    );
    toast.success('Emergency case status updated.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-danger">Acute Care Operations</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Emergency &amp; ESI Triage Queue</h2>
          <p className="mt-1.5 text-sm text-navy-700">Prioritize arrivals by Emergency Severity Index (ESI 1–5) and dispatch trauma bays.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} aria-hidden="true" />
          New Triage Intake
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-danger"><ShieldAlert size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Critical (ESI 1–2)</p><p className="mt-1 text-2xl font-extrabold text-danger">{queue.filter((q) => q.esi <= 2).length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-warning"><Clock3 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Waiting Assessment</p><p className="mt-1 text-2xl font-extrabold">{queue.filter((q) => q.status === 'WAITING').length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Ambulance size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Total Active Cases</p><p className="mt-1 text-2xl font-extrabold">{queue.length}</p></div>
        </Card>
      </div>

      <Card>
        <div className="responsive-table overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                <th className="py-3 pr-3">Case</th>
                <th className="py-3 px-2">Patient</th>
                <th className="py-3 px-2">Chief Complaint</th>
                <th className="py-3 px-2">Acuity</th>
                <th className="py-3 px-2">Wait</th>
                <th className="py-3 px-2">Bay / Status</th>
                <th className="py-3 pl-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((item) => (
                <tr key={item.id} className="border-b border-navy-100/80 last:border-0">
                  <td data-label="Case" className="py-3.5 pr-3 font-bold text-teal-700">{item.id}</td>
                  <td data-label="Patient" className="py-3.5 px-2 font-semibold text-ink">{item.patient} <span className="text-xs text-navy-500">({item.age}y)</span></td>
                  <td data-label="Complaint" className="py-3.5 px-2 text-navy-700">{item.complaint}</td>
                  <td data-label="Acuity" className="py-3.5 px-2"><Badge tone={ESI_META[item.esi].tone}>{ESI_META[item.esi].label}</Badge></td>
                  <td data-label="Wait" className="py-3.5 px-2 font-semibold">{item.waitMins} min</td>
                  <td data-label="Status" className="py-3.5 px-2"><Badge tone={item.status === 'IN_BAY' ? 'info' : 'default'}>{item.bay} · {item.status}</Badge></td>
                  <td data-label="Action" className="py-3.5 pl-2 text-right">
                    {item.status !== 'ADMITTED' && (
                      <Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => advanceStatus(item.id)}>
                        Advance
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Emergency Triage Intake" onClose={() => setOpen(false)}>
        <form onSubmit={addPatient} className="space-y-4">
          <Input label="Patient Name" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required />
          <Input label="Age" type="number" min="0" max="120" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required />
          <Input label="Chief Complaint" placeholder="e.g. Severe shortness of breath" value={form.complaint} onChange={(e) => setForm({ ...form, complaint: e.target.value })} required />
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-ink">Acuity Level (ESI)</span>
            <select
              value={form.esi}
              onChange={(e) => setForm({ ...form, esi: e.target.value })}
              className="min-h-11 w-full rounded-lg border border-navy-200 bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-teal-600"
            >
              <option value="1">ESI-1 · Resuscitation (Immediate)</option>
              <option value="2">ESI-2 · Emergent (&lt; 10 min)</option>
              <option value="3">ESI-3 · Urgent (Stable vitals)</option>
              <option value="4">ESI-4 · Less Urgent</option>
              <option value="5">ESI-5 · Non-Urgent</option>
            </select>
          </label>
          <Button type="submit" className="w-full">Add to Triage Queue</Button>
        </form>
      </Modal>
    </div>
  );
}
