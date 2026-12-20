import { useState } from 'react';
import { CheckCircle2, FileCheck2, Plus, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLocale } from '../context/LocaleContext';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_CLAIMS = [
  { id: 'CLM-881', patient: 'Maya Iyer', payer: 'GlobalHealth TPA', policy: 'GH-994021', icd: 'I25.1', billed: 4200, approved: 3900, status: 'APPROVED' },
  { id: 'CLM-882', patient: 'Rohan Sharma', payer: 'Aetna International', policy: 'AI-773190', icd: 'S83.5', billed: 6100, approved: 0, status: 'SUBMITTED' },
  { id: 'CLM-883', patient: 'Arjun Patel', payer: 'Cigna Global', policy: 'CG-204118', icd: 'I21.9', billed: 11800, approved: 11200, status: 'SETTLED' },
  { id: 'CLM-884', patient: 'Daniel Kim', payer: 'BlueCross Care', policy: 'BC-550912', icd: 'J18.9', billed: 1450, approved: 0, status: 'PRE_AUTH' },
];

const TONE = { PRE_AUTH: 'default', SUBMITTED: 'warning', APPROVED: 'info', SETTLED: 'success', DENIED: 'danger' };

export default function InsuranceClaims() {
  const { formatCurrency } = useLocale();
  const [claims, setClaims] = useState(INITIAL_CLAIMS);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patient: '', payer: '', policy: '', icd: '', billed: '' });

  const advance = (id) => {
    const flow = ['PRE_AUTH', 'SUBMITTED', 'APPROVED', 'SETTLED'];
    setClaims((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = flow[Math.min(flow.indexOf(c.status) + 1, flow.length - 1)];
        return { ...c, status: next, approved: ['APPROVED', 'SETTLED'].includes(next) && c.approved === 0 ? Math.round(c.billed * 0.9) : c.approved };
      }),
    );
    toast.success('Insurance claim status updated.');
  };

  const addClaim = (e) => {
    e.preventDefault();
    if (!form.patient.trim() || !form.payer.trim() || !form.billed) return toast.error('Patient, payer, and billed amount are required.');
    setClaims((prev) => [
      { id: `CLM-${885 + prev.length}`, patient: form.patient.trim(), payer: form.payer.trim(), policy: form.policy.trim() || 'POL-PENDING', icd: form.icd.trim() || 'Z00.0', billed: Number(form.billed), approved: 0, status: 'PRE_AUTH' },
      ...prev,
    ]);
    setOpen(false);
    setForm({ patient: '', payer: '', policy: '', icd: '', billed: '' });
    toast.success('Pre-authorization claim initiated.');
  };

  const totalBilled = claims.reduce((sum, c) => sum + c.billed, 0);
  const totalApproved = claims.reduce((sum, c) => sum + c.approved, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-teal-700">Revenue Cycle Management</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Insurance, TPA &amp; Claims</h2>
          <p className="mt-1.5 text-sm text-navy-700">Pre-authorization tracking, ICD-10 claim coding, payer approvals, and settlement reconciliation.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} aria-hidden="true" />
          New Claim / Pre-Auth
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><FileCheck2 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Total Billed</p><p className="mt-1 text-2xl font-extrabold">{formatCurrency(totalBilled, 'USD')}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-success"><CheckCircle2 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Approved / Settled</p><p className="mt-1 text-2xl font-extrabold text-success">{formatCurrency(totalApproved, 'USD')}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-50 text-navy-700"><ShieldCheck size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Active Claims</p><p className="mt-1 text-2xl font-extrabold">{claims.length}</p></div>
        </Card>
      </div>

      <Card>
        <div className="responsive-table overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                <th className="py-3 pr-3">Claim ID</th>
                <th className="py-3 px-2">Patient</th>
                <th className="py-3 px-2">Payer / Policy</th>
                <th className="py-3 px-2">ICD-10</th>
                <th className="py-3 px-2">Billed</th>
                <th className="py-3 px-2">Approved</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 pl-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id} className="border-b border-navy-100/80 last:border-0">
                  <td data-label="Claim" className="py-3.5 pr-3 font-bold text-teal-700">{c.id}</td>
                  <td data-label="Patient" className="py-3.5 px-2 font-semibold">{c.patient}</td>
                  <td data-label="Payer" className="py-3.5 px-2">
                    <p className="font-semibold text-ink">{c.payer}</p>
                    <p className="text-xs text-navy-500">{c.policy}</p>
                  </td>
                  <td data-label="ICD-10" className="py-3.5 px-2 font-mono text-xs">{c.icd}</td>
                  <td data-label="Billed" className="py-3.5 px-2 font-semibold">{formatCurrency(c.billed, 'USD')}</td>
                  <td data-label="Approved" className="py-3.5 px-2 font-semibold text-success">{formatCurrency(c.approved, 'USD')}</td>
                  <td data-label="Status" className="py-3.5 px-2"><Badge tone={TONE[c.status]}>{c.status.replaceAll('_', ' ')}</Badge></td>
                  <td data-label="Action" className="py-3.5 pl-2 text-right">
                    {c.status !== 'SETTLED' && (
                      <Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => advance(c.id)}>Advance</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Initiate Insurance Claim" onClose={() => setOpen(false)}>
        <form onSubmit={addClaim} className="space-y-4">
          <Input label="Patient Name" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required />
          <Input label="Insurance / TPA Provider" value={form.payer} onChange={(e) => setForm({ ...form, payer: e.target.value })} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Policy Number" value={form.policy} onChange={(e) => setForm({ ...form, policy: e.target.value })} />
            <Input label="ICD-10 Code" placeholder="I25.1" value={form.icd} onChange={(e) => setForm({ ...form, icd: e.target.value })} />
          </div>
          <Input label="Billed Amount (USD)" type="number" min="1" value={form.billed} onChange={(e) => setForm({ ...form, billed: e.target.value })} required />
          <Button type="submit" className="w-full">Submit Pre-Authorization</Button>
        </form>
      </Modal>
    </div>
  );
}
