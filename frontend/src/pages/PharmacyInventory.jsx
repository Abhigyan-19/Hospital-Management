import { useMemo, useState } from 'react';
import { AlertCircle, PackageCheck, Pill, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal, SearchBox } from '../components/ui';

const INITIAL_STOCK = [
  { id: 1, name: 'Amoxicillin 500mg', category: 'Antibiotic', batch: 'AMX-2604', stock: 340, reorderAt: 100, expiry: '2027-08-31' },
  { id: 2, name: 'Amlodipine 5mg', category: 'Cardiac', batch: 'AML-2611', stock: 62, reorderAt: 100, expiry: '2027-04-15' },
  { id: 3, name: 'Paracetamol IV 1g', category: 'Analgesic', batch: 'PCM-2590', stock: 18, reorderAt: 50, expiry: '2027-01-20' },
  { id: 4, name: 'Insulin Glargine', category: 'Endocrine', batch: 'INS-2609', stock: 85, reorderAt: 40, expiry: '2027-06-30' },
  { id: 5, name: 'Atorvastatin 20mg', category: 'Cardiac', batch: 'ATV-2622', stock: 215, reorderAt: 80, expiry: '2028-02-28' },
];

export default function PharmacyInventory() {
  const [items, setItems] = useState(INITIAL_STOCK);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'General', batch: '', stock: '', reorderAt: '50', expiry: '' });

  const filtered = useMemo(
    () => items.filter((item) => `${item.name} ${item.category} ${item.batch}`.toLowerCase().includes(search.toLowerCase())),
    [items, search],
  );

  const lowStockCount = items.filter((i) => i.stock <= i.reorderAt).length;

  const adjustStock = (id, delta) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, stock: Math.max(0, item.stock + delta) } : item)));
    toast.success(delta > 0 ? 'Stock replenished.' : 'Unit dispensed from inventory.');
  };

  const addItem = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.stock) return toast.error('Medication name and quantity are required.');
    setItems((prev) => [
      {
        id: Date.now(),
        name: form.name.trim(),
        category: form.category.trim() || 'General',
        batch: form.batch.trim() || `BAT-${Math.floor(1000 + Math.random() * 9000)}`,
        stock: Number(form.stock),
        reorderAt: Number(form.reorderAt || 50),
        expiry: form.expiry || '2027-12-31',
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({ name: '', category: 'General', batch: '', stock: '', reorderAt: '50', expiry: '' });
    toast.success('Medication batch added to pharmacy inventory.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-teal-700">Pharmacy Operations</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Pharmacy &amp; Medication Inventory</h2>
          <p className="mt-1.5 text-sm text-navy-700">Track batch expiry dates, stock thresholds, dispensing, and automated reorder alerts.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} aria-hidden="true" />
          Add Medication Batch
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Pill size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Tracked SKUs</p><p className="mt-1 text-2xl font-extrabold">{items.length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-warning"><AlertCircle size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Low Stock Alerts</p><p className="mt-1 text-2xl font-extrabold text-warning">{lowStockCount}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-success"><PackageCheck size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Total Units On Hand</p><p className="mt-1 text-2xl font-extrabold">{items.reduce((acc, i) => acc + i.stock, 0)}</p></div>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h3 className="font-display text-lg font-bold">Stock Register</h3>
          <div className="w-full sm:w-72">
            <SearchBox value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search medication or batch…" />
          </div>
        </div>
        <div className="responsive-table overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs font-bold uppercase text-navy-500">
                <th className="py-3 pr-3">Medication</th>
                <th className="py-3 px-2">Batch</th>
                <th className="py-3 px-2">On Hand</th>
                <th className="py-3 px-2">Expiry</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 pl-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const isLow = item.stock <= item.reorderAt;
                return (
                  <tr key={item.id} className="border-b border-navy-100/80 last:border-0">
                    <td data-label="Medication" className="py-3.5 pr-3">
                      <p className="font-bold text-ink">{item.name}</p>
                      <p className="text-xs text-navy-500">{item.category}</p>
                    </td>
                    <td data-label="Batch" className="py-3.5 px-2 font-mono text-xs">{item.batch}</td>
                    <td data-label="On Hand" className="py-3.5 px-2 font-bold">{item.stock}</td>
                    <td data-label="Expiry" className="py-3.5 px-2 text-navy-700">{item.expiry}</td>
                    <td data-label="Status" className="py-3.5 px-2">
                      <Badge tone={isLow ? 'warning' : 'success'}>{isLow ? 'Low Stock' : 'In Stock'}</Badge>
                    </td>
                    <td data-label="Actions" className="py-3.5 pl-2">
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" className="min-h-8 px-2.5 text-xs" onClick={() => adjustStock(item.id, -1)}>Dispense</Button>
                        <Button variant="ghost" className="min-h-8 px-2.5 text-xs" onClick={() => adjustStock(item.id, 25)}>+25 Restock</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Add Medication Batch" onClose={() => setOpen(false)}>
        <form onSubmit={addItem} className="space-y-4">
          <Input label="Medication Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <Input label="Batch Number" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} placeholder="AMX-2615" />
            <Input label="Quantity" type="number" min="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
            <Input label="Reorder Threshold" type="number" min="1" value={form.reorderAt} onChange={(e) => setForm({ ...form, reorderAt: e.target.value })} />
          </div>
          <Input label="Expiry Date" type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
          <Button type="submit" className="w-full">Save Medication Batch</Button>
        </form>
      </Modal>
    </div>
  );
}
