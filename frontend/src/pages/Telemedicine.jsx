import { useState } from 'react';
import { Calendar, Plus, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_SESSIONS = [
  { id: 'TEL-101', patient: 'Clara Jensen', doctor: 'Dr. Anika Sharma', specialty: 'Cardiology', time: 'Today · 11:30 AM', status: 'READY' },
  { id: 'TEL-102', patient: 'Vikram Rao', doctor: 'Dr. Priya Rao', specialty: 'Paediatrics', time: 'Today · 02:00 PM', status: 'SCHEDULED' },
  { id: 'TEL-103', patient: 'Elena M.', doctor: 'Dr. Kabir Menon', specialty: 'Orthopaedics', time: 'Yesterday · 04:15 PM', status: 'COMPLETED' },
];

const TONE = { READY: 'success', LIVE: 'danger', SCHEDULED: 'info', COMPLETED: 'default' };

export default function Telemedicine() {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patient: '', doctor: 'Dr. Anika Sharma', specialty: 'Cardiology', time: '' });

  const toggleCall = (id) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = s.status === 'LIVE' ? 'COMPLETED' : 'LIVE';
        toast.success(next === 'LIVE' ? `Connected to video room ${s.id}.` : `Session ${s.id} ended.`);
        return { ...s, status: next };
      }),
    );
  };

  const schedule = (e) => {
    e.preventDefault();
    if (!form.patient.trim()) return toast.error('Patient name is required.');
    setSessions((prev) => [
      { id: `TEL-${104 + prev.length}`, patient: form.patient.trim(), doctor: form.doctor, specialty: form.specialty, time: form.time || 'Tomorrow · 10:00 AM', status: 'SCHEDULED' },
      ...prev,
    ]);
    setOpen(false);
    setForm({ patient: '', doctor: 'Dr. Anika Sharma', specialty: 'Cardiology', time: '' });
    toast.success('Telemedicine video consultation scheduled.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-teal-700">Virtual Care</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Telemedicine &amp; Video Consultations</h2>
          <p className="mt-1.5 text-sm text-navy-700">Conduct remote follow-ups, international second opinions, and encrypted video visits.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} aria-hidden="true" />
          Schedule Video Visit
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {sessions.map((s) => (
          <Card key={s.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-teal-700">{s.id}</span>
                <Badge tone={TONE[s.status]}>{s.status}</Badge>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-ink">{s.patient}</h3>
              <p className="mt-1 text-sm text-navy-700">{s.doctor} · {s.specialty}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-500">
                <Calendar size={14} aria-hidden="true" /> {s.time}
              </p>
            </div>
            <div className="mt-5 border-t border-navy-100 pt-4">
              {s.status !== 'COMPLETED' ? (
                <Button
                  variant={s.status === 'LIVE' ? 'secondary' : 'primary'}
                  className="w-full"
                  onClick={() => toggleCall(s.id)}
                >
                  <Video size={17} aria-hidden="true" />
                  {s.status === 'LIVE' ? 'End Consultation' : 'Join Video Room'}
                </Button>
              ) : (
                <p className="text-center text-xs font-semibold text-navy-500">Summary saved to patient chart</p>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} title="Schedule Telemedicine Consult" onClose={() => setOpen(false)}>
        <form onSubmit={schedule} className="space-y-4">
          <Input label="Patient Name" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required />
          <Input label="Consulting Physician" value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} required />
          <Input label="Specialty" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} required />
          <Input label="Date & Time" placeholder="Tomorrow · 10:30 AM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          <Button type="submit" className="w-full">Confirm Video Visit</Button>
        </form>
      </Modal>
    </div>
  );
}
