import { useState } from 'react';
import { AlertTriangle, Droplets, Plus, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_STOCK = [
  { group: 'O-', units: 4, min: 6, expiringSoon: 1 },
  { group: 'O+', units: 28, min: 15, expiringSoon: 3 },
  { group: 'A-', units: 7, min: 6, expiringSoon: 0 },
  { group: 'A+', units: 22, min: 12, expiringSoon: 2 },
  { group: 'B-', units: 3, min: 5, expiringSoon: 0 },
  { group: 'B+', units: 19, min: 12, expiringSoon: 1 },
  { group: 'AB-', units: 5, min: 4, expiringSoon: 0 },
  { group: 'AB+', units: 11, min: 6, expiringSoon: 1 },
];

const INITIAL_DONORS = [
  { id: 'D-901', name: 'Priya Menon', group: 'O-', phone: '+1 555-0142', lastDonation: '2026-12-10', eligible: 'Cleared' },
  { id: 'D-902', name: 'Marcus Chen', group: 'A+', phone: '+1 555-0188', lastDonation: '2026-11-28', eligible: 'Cleared' },
  { id: 'D-903', name: 'Ananya Rao', group: 'B-', phone: '+1 555-0193', lastDonation: '2026-12-15', eligible: 'Cross-Match Pending' },
];

export default function BloodBank() {
  const [stock, setStock] = useState(INITIAL_STOCK);
  const [donors, setDonors] = useState(INITIAL_DONORS);
  const [donorOpen, setDonorOpen] = useState(false);
  const [form, setForm] = useState({ name: '', group: 'O+', phone: '' });

  const adjustUnit = (group, delta) => {
    setStock((prev) =>
      prev.map((item) => (item.group === group ? { ...item, units: Math.max(0, item.units + delta) } : item)),
    );
    toast.success(delta > 0 ? `Added 1 unit of ${group}.` : `Issued 1 unit of ${group} after cross-match.`);
  };

  const addDonor = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return toast.error('Donor name and phone are required.');
    setDonors((prev) => [
      { id: `D-${904 + prev.length}`, name: form.name.trim(), group: form.group, phone: form.phone.trim(), lastDonation: new Date().toISOString().slice(0, 10), eligible: 'Cleared' },
      ...prev,
    ]);
    adjustUnit(form.group, 1);
    setDonorOpen(false);
    setForm({ name: '', group: 'O+', phone: '' });
  };

  const totalUnits = stock.reduce((acc, s) => acc + s.units, 0);
  const criticalGroups = stock.filter((s) => s.units < s.min).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-danger">Transfusion Medicine</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Blood Bank &amp; Donor Registry</h2>
          <p className="mt-1.5 text-sm text-navy-700">Live blood-group inventory, cross-match issuance, expiry alerts, and donor screening.</p>
        </div>
        <Button onClick={() => setDonorOpen(true)}>
          <UserPlus size={18} aria-hidden="true" />
          Log Donation
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-danger"><Droplets size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Total Units Available</p><p className="mt-1 text-2xl font-extrabold">{totalUnits}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-warning"><AlertTriangle size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Critical Low Groups</p><p className="mt-1 text-2xl font-extrabold text-danger">{criticalGroups}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Plus size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Registered Donors</p><p className="mt-1 text-2xl font-extrabold">{donors.length}</p></div>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stock.map((item) => {
          const isLow = item.units < item.min;
          return (
            <Card key={item.group} className={isLow ? 'border-red-200 bg-red-50/30' : ''}>
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-extrabold text-ink">{item.group}</span>
                <Badge tone={isLow ? 'danger' : 'success'}>{isLow ? 'Critical' : 'Healthy'}</Badge>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-navy-900">{item.units} <span className="text-sm font-semibold text-navy-500">units</span></p>
              <p className="mt-1 text-xs text-navy-500">Min threshold: {item.min} · Expiring soon: {item.expiringSoon}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" className="min-h-8 flex-1 px-2 text-xs" onClick={() => adjustUnit(item.group, -1)} disabled={item.units === 0}>Issue</Button>
                <Button variant="ghost" className="min-h-8 flex-1 px-2 text-xs" onClick={() => adjustUnit(item.group, 1)}>+1 Unit</Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <h3 className="font-display text-lg font-bold">Recent Donor Registry</h3>
        <div className="responsive-table mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                <th className="py-3 pr-3">ID</th>
                <th className="py-3 px-2">Donor</th>
                <th className="py-3 px-2">Blood Group</th>
                <th className="py-3 px-2">Phone</th>
                <th className="py-3 px-2">Last Donation</th>
                <th className="py-3 pl-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {donors.map((d) => (
                <tr key={d.id} className="border-b border-navy-100/80 last:border-0">
                  <td data-label="ID" className="py-3.5 pr-3 font-bold text-teal-700">{d.id}</td>
                  <td data-label="Donor" className="py-3.5 px-2 font-semibold">{d.name}</td>
                  <td data-label="Group" className="py-3.5 px-2"><Badge tone="danger">{d.group}</Badge></td>
                  <td data-label="Phone" className="py-3.5 px-2 text-navy-700">{d.phone}</td>
                  <td data-label="Date" className="py-3.5 px-2 text-navy-700">{d.lastDonation}</td>
                  <td data-label="Status" className="py-3.5 pl-2 text-right"><Badge tone={d.eligible === 'Cleared' ? 'success' : 'warning'}>{d.eligible}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={donorOpen} title="Log Blood Donation" onClose={() => setDonorOpen(false)}>
        <form onSubmit={addDonor} className="space-y-4">
          <Input label="Donor Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-ink">Blood Group</span>
            <select value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} className="min-h-11 w-full rounded-lg border border-navy-200 bg-white px-3 text-sm font-semibold text-ink">
              {stock.map((s) => <option key={s.group} value={s.group}>{s.group}</option>)}
            </select>
          </label>
          <Button type="submit" className="w-full">Save Donation &amp; Increment Stock</Button>
        </form>
      </Modal>
    </div>
  );
}
