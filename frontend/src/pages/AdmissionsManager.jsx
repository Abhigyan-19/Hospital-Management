import { useState } from 'react';
import { ArrowRightLeft, BedDouble, Clock3, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_ADMISSIONS = [
  {
    id: 'ADM-501',
    patient: 'Maya Iyer',
    doctor: 'Dr. Anika Sharma',
    ward: 'Cardiology ICU',
    room: 'Room 101 (ICU)',
    bed: 'Bed 1',
    admittedAt: '2026-12-18 08:20',
    status: 'ADMITTED',
    history: [
      { room: 'Emergency Bay 1', start: '2026-12-18 08:20', end: '2026-12-18 10:00', reason: 'ADMISSION' },
      { room: 'Cardiology ICU · Room 101 · Bed 1', start: '2026-12-18 10:00', end: 'Active', reason: 'ESCALATION' },
    ],
  },
  {
    id: 'ADM-502',
    patient: 'Rohan Sharma',
    doctor: 'Dr. Kabir Menon',
    ward: 'Orthopaedics Wing',
    room: 'Room 204 (General)',
    bed: 'Bed 3',
    admittedAt: '2026-12-19 14:10',
    status: 'ADMITTED',
    history: [
      { room: 'Ortho Ward · Room 204 · Bed 3', start: '2026-12-19 14:10', end: 'Active', reason: 'ADMISSION' },
    ],
  },
];

export default function AdmissionsManager() {
  const [admissions, setAdmissions] = useState(INITIAL_ADMISSIONS);
  const [transferring, setTransferring] = useState(null);
  const [newRoom, setNewRoom] = useState('General Ward · Room 302');
  const [newBed, setNewBed] = useState('Bed 2');
  const [reason, setReason] = useState('STEP_DOWN');

  const submitTransfer = (e) => {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setAdmissions((prev) =>
      prev.map((adm) => {
        if (adm.id !== transferring.id) return adm;
        const closedHistory = adm.history.map((h) => (h.end === 'Active' ? { ...h, end: now } : h));
        return {
          ...adm,
          room: newRoom,
          bed: newBed,
          history: [...closedHistory, { room: `${newRoom} · ${newBed}`, start: now, end: 'Active', reason }],
        };
      }),
    );
    toast.success(`Transferred ${transferring.patient} to ${newRoom} · ${newBed} with zero overlap.`);
    setTransferring(null);
  };

  const discharge = (id) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setAdmissions((prev) =>
      prev.map((adm) =>
        adm.id === id
          ? { ...adm, status: 'DISCHARGED', history: adm.history.map((h) => (h.end === 'Active' ? { ...h, end: now } : h)) }
          : adm,
      ),
    );
    toast.success('Patient discharged and active bed assignment closed.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-sm font-bold text-teal-700">Inpatient Care (ADT)</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Admissions &amp; Room Transfer Timeline</h2>
        <p className="mt-1.5 text-sm text-navy-700">
          Models half-open <code className="rounded bg-navy-100 px-1.5 py-0.5 text-xs font-bold">[start_time, end_time)</code> occupancy across <strong>Ward → Room → Bed</strong> so every patient holds one unique bed at any instant.
        </p>
      </div>

      <div className="space-y-4">
        {admissions.map((adm) => (
          <Card key={adm.id}>
            <div className="flex flex-col justify-between gap-4 border-b border-navy-100 pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-teal-700">{adm.id}</span>
                  <h3 className="font-display text-xl font-bold text-ink">{adm.patient}</h3>
                  <Badge tone={adm.status === 'ADMITTED' ? 'info' : 'success'}>{adm.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-navy-700">
                  Attending: <strong>{adm.doctor}</strong> · Current: <strong>{adm.room} · {adm.bed}</strong>
                </p>
              </div>
              {adm.status === 'ADMITTED' && (
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" className="min-h-9 px-3.5 text-xs" onClick={() => setTransferring(adm)}>
                    <ArrowRightLeft size={15} aria-hidden="true" /> Transfer Room/Bed
                  </Button>
                  <Button variant="ghost" className="min-h-9 px-3.5 text-xs text-danger" onClick={() => discharge(adm.id)}>
                    <LogOut size={15} aria-hidden="true" /> Discharge
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-500">
                <Clock3 size={14} aria-hidden="true" /> Bed Assignment History
              </p>
              <div className="grid gap-2 md:grid-cols-2">
                {adm.history.map((h, i) => (
                  <div key={`${adm.id}-${i}`} className="flex items-center justify-between rounded-xl border border-navy-100 bg-navy-50/50 px-3.5 py-2.5 text-xs">
                    <div>
                      <p className="flex items-center gap-1.5 font-bold text-ink">
                        <BedDouble size={14} className="text-teal-700" aria-hidden="true" /> {h.room}
                      </p>
                      <p className="mt-0.5 text-navy-500">[{h.start} → {h.end})</p>
                    </div>
                    <Badge tone={h.end === 'Active' ? 'success' : 'default'}>{h.reason}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(transferring)} title={`Transfer ${transferring?.patient || ''}`} onClose={() => setTransferring(null)}>
        <form onSubmit={submitTransfer} className="space-y-4">
          <Input label="Destination Ward & Room" value={newRoom} onChange={(e) => setNewRoom(e.target.value)} required />
          <Input label="Destination Bed" value={newBed} onChange={(e) => setNewBed(e.target.value)} required />
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-ink">Transfer Reason</span>
            <select value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-11 w-full rounded-lg border border-navy-200 bg-white px-3 text-sm font-semibold text-ink">
              <option value="STEP_DOWN">Step-Down (ICU → General)</option>
              <option value="ESCALATION">Escalation (General → ICU)</option>
              <option value="ISOLATION">Isolation Transfer</option>
              <option value="OTHER">Other Clinical Reason</option>
            </select>
          </label>
          <Button type="submit" className="w-full">Confirm Non-Overlapping Transfer</Button>
        </form>
      </Modal>
    </div>
  );
}
