import { useState } from 'react';
import { CheckCircle2, Cpu, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card } from '../components/ui';

const INITIAL_ASSETS = [
  { id: 'EQ-01', name: 'MRI Scanner 3T (Siemens)', dept: 'Radiology', status: 'OPERATIONAL', utilization: 82, nextService: '2027-02-15' },
  { id: 'EQ-02', name: 'ICU Ventilator V60', dept: 'Cardiology ICU', status: 'IN_USE', utilization: 94, nextService: '2027-01-10' },
  { id: 'EQ-03', name: 'CT Scanner 128-Slice', dept: 'Diagnostics', status: 'MAINTENANCE', utilization: 0, nextService: 'Due now' },
  { id: 'EQ-04', name: 'Defibrillator Zoll R-Series', dept: 'Emergency Bay', status: 'OPERATIONAL', utilization: 65, nextService: '2027-03-01' },
  { id: 'EQ-05', name: 'Smart Infusion Pump #12', dept: 'Ortho Ward', status: 'CALIBRATION', utilization: 40, nextService: '2026-12-28' },
];

const TONE = { OPERATIONAL: 'success', IN_USE: 'info', MAINTENANCE: 'danger', CALIBRATION: 'warning' };

export default function MedicalEquipment() {
  const [assets, setAssets] = useState(INITIAL_ASSETS);

  const toggleService = (id) => {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: a.status === 'MAINTENANCE' ? 'OPERATIONAL' : 'MAINTENANCE', nextService: a.status === 'MAINTENANCE' ? '2027-06-01' : 'Due now' }
          : a,
      ),
    );
    toast.success('Equipment maintenance status updated.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-sm font-bold text-teal-700">Biomedical &amp; IoMT</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Medical Equipment &amp; Asset Tracking</h2>
        <p className="mt-1.5 text-sm text-navy-700">Monitor critical hospital hardware, utilization rates, preventive calibration, and downtime alerts.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Cpu size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Total Assets</p><p className="mt-1 text-2xl font-extrabold">{assets.length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-success"><CheckCircle2 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Active / Ready</p><p className="mt-1 text-2xl font-extrabold text-success">{assets.filter((a) => ['OPERATIONAL', 'IN_USE'].includes(a.status)).length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-danger"><Wrench size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Service / Calibration</p><p className="mt-1 text-2xl font-extrabold text-danger">{assets.filter((a) => ['MAINTENANCE', 'CALIBRATION'].includes(a.status)).length}</p></div>
        </Card>
      </div>

      <Card>
        <div className="responsive-table overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                <th className="py-3 pr-3">Asset ID</th>
                <th className="py-3 px-2">Equipment</th>
                <th className="py-3 px-2">Department</th>
                <th className="py-3 px-2">Utilization</th>
                <th className="py-3 px-2">Next Service</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 pl-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id} className="border-b border-navy-100/80 last:border-0">
                  <td data-label="Asset ID" className="py-3.5 pr-3 font-mono text-xs font-bold text-teal-700">{a.id}</td>
                  <td data-label="Equipment" className="py-3.5 px-2 font-semibold text-ink">{a.name}</td>
                  <td data-label="Department" className="py-3.5 px-2 text-navy-700">{a.dept}</td>
                  <td data-label="Utilization" className="py-3.5 px-2 font-semibold">{a.utilization}%</td>
                  <td data-label="Next Service" className="py-3.5 px-2 text-navy-700">{a.nextService}</td>
                  <td data-label="Status" className="py-3.5 px-2"><Badge tone={TONE[a.status]}>{a.status}</Badge></td>
                  <td data-label="Action" className="py-3.5 pl-2 text-right">
                    <Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => toggleService(a.id)}>
                      {a.status === 'MAINTENANCE' ? 'Mark Ready' : 'Log Service'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
