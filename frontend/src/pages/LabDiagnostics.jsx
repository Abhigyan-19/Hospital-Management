import { useState } from 'react';
import { CheckCircle2, Clock3, FlaskConical, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_ORDERS = [
  { id: 'LAB-2101', patient: 'Maya Iyer', test: 'Complete Blood Count (CBC)', category: 'Pathology', priority: 'ROUTINE', status: 'VERIFIED', result: 'WBC 6.8 · Hgb 13.4 g/dL' },
  { id: 'LAB-2102', patient: 'Rohan Sharma', test: 'Troponin-I & Cardiac Panel', category: 'Biochemistry', priority: 'STAT', status: 'PROCESSING', result: 'Pending verification' },
  { id: 'LAB-2103', patient: 'Leela Nair', test: 'Chest X-Ray (AP View)', category: 'Radiology', priority: 'URGENT', status: 'COLLECTED', result: 'In imaging review' },
  { id: 'LAB-2104', patient: 'Arjun Patel', test: 'Lipid Profile & HbA1c', category: 'Biochemistry', priority: 'ROUTINE', status: 'ORDERED', result: 'Awaiting sample' },
];

const priorityTone = { STAT: 'danger', URGENT: 'warning', ROUTINE: 'info' };
const statusTone = { ORDERED: 'default', COLLECTED: 'info', PROCESSING: 'warning', VERIFIED: 'success' };

export default function LabDiagnostics() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patient: '', test: '', category: 'Pathology', priority: 'ROUTINE' });

  const createOrder = (e) => {
    e.preventDefault();
    if (!form.patient.trim() || !form.test.trim()) return toast.error('Patient and test name are required.');
    setOrders((prev) => [
      {
        id: `LAB-${2105 + prev.length}`,
        patient: form.patient.trim(),
        test: form.test.trim(),
        category: form.category,
        priority: form.priority,
        status: 'ORDERED',
        result: 'Awaiting sample',
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({ patient: '', test: '', category: 'Pathology', priority: 'ROUTINE' });
    toast.success('Diagnostic order created.');
  };

  const advance = (id) => {
    const flow = ['ORDERED', 'COLLECTED', 'PROCESSING', 'VERIFIED'];
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== id) return order;
        const idx = flow.indexOf(order.status);
        const nextStatus = flow[Math.min(idx + 1, flow.length - 1)];
        return {
          ...order,
          status: nextStatus,
          result: nextStatus === 'VERIFIED' ? 'Within reference range · Signed' : nextStatus === 'PROCESSING' ? 'Analyzing sample' : 'Sample received',
        };
      }),
    );
    toast.success('Lab order status updated.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-teal-700">Diagnostics &amp; Imaging</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Laboratory &amp; Radiology Orders</h2>
          <p className="mt-1.5 text-sm text-navy-700">End-to-end diagnostic workflow from order entry and sample collection to verified results.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} aria-hidden="true" />
          New Lab Order
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><FlaskConical size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Total Orders</p><p className="mt-1 text-2xl font-extrabold">{orders.length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-danger"><Clock3 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">STAT / Urgent</p><p className="mt-1 text-2xl font-extrabold text-danger">{orders.filter((o) => o.priority !== 'ROUTINE' && o.status !== 'VERIFIED').length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-success"><CheckCircle2 size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Verified Results</p><p className="mt-1 text-2xl font-extrabold text-success">{orders.filter((o) => o.status === 'VERIFIED').length}</p></div>
        </Card>
      </div>

      <Card>
        <div className="responsive-table overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                <th className="py-3 pr-3">Order ID</th>
                <th className="py-3 px-2">Patient</th>
                <th className="py-3 px-2">Test / Imaging</th>
                <th className="py-3 px-2">Priority</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2">Result</th>
                <th className="py-3 pl-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-navy-100/80 last:border-0">
                  <td data-label="Order ID" className="py-3.5 pr-3 font-bold text-teal-700">{order.id}</td>
                  <td data-label="Patient" className="py-3.5 px-2 font-semibold">{order.patient}</td>
                  <td data-label="Test" className="py-3.5 px-2">
                    <p className="font-semibold text-ink">{order.test}</p>
                    <p className="text-xs text-navy-500">{order.category}</p>
                  </td>
                  <td data-label="Priority" className="py-3.5 px-2"><Badge tone={priorityTone[order.priority]}>{order.priority}</Badge></td>
                  <td data-label="Status" className="py-3.5 px-2"><Badge tone={statusTone[order.status]}>{order.status}</Badge></td>
                  <td data-label="Result" className="py-3.5 px-2 text-xs text-navy-700">{order.result}</td>
                  <td data-label="Action" className="py-3.5 pl-2 text-right">
                    {order.status !== 'VERIFIED' && (
                      <Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => advance(order.id)}>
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

      <Modal open={open} title="Create Diagnostic Order" onClose={() => setOpen(false)}>
        <form onSubmit={createOrder} className="space-y-4">
          <Input label="Patient Name" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required />
          <Input label="Test / Scan Name" placeholder="e.g. Complete Blood Count" value={form.test} onChange={(e) => setForm({ ...form, test: e.target.value })} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-ink">Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-navy-200 bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-teal-600"
              >
                <option value="Pathology">Pathology</option>
                <option value="Biochemistry">Biochemistry</option>
                <option value="Radiology">Radiology</option>
                <option value="Microbiology">Microbiology</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-ink">Priority</span>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-navy-200 bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-teal-600"
              >
                <option value="ROUTINE">Routine</option>
                <option value="URGENT">Urgent</option>
                <option value="STAT">STAT (Immediate)</option>
              </select>
            </label>
          </div>
          <Button type="submit" className="w-full">Submit Diagnostic Order</Button>
        </form>
      </Modal>
    </div>
  );
}
