import { useState } from 'react';
import { Ambulance, MapPin, Navigation, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INITIAL_FLEET = [
  { id: 'AMB-01', type: 'ICU-on-Wheels (ALS)', crew: 'Dr. Roy · Paramedic K. Das', location: 'Central Medical Campus', status: 'AVAILABLE', eta: '—' },
  { id: 'AMB-02', type: 'Advanced Life Support', crew: 'Paramedic S. Nair · M. Ali', location: 'North Ring Road, Exit 4', status: 'EN_ROUTE', eta: '6 min' },
  { id: 'AMB-03', type: 'Basic Life Support', crew: 'Paramedic R. Gomez · T. Lin', location: 'Westbridge District', status: 'ON_SCENE', eta: 'Arrived' },
  { id: 'AMB-04', type: 'Neonatal Transport Unit', crew: 'Standby Team B', location: 'Service Bay 2', status: 'MAINTENANCE', eta: '—' },
];

const TONE = { AVAILABLE: 'success', EN_ROUTE: 'warning', ON_SCENE: 'danger', MAINTENANCE: 'default' };

export default function AmbulanceFleet() {
  const [fleet, setFleet] = useState(INITIAL_FLEET);
  const [dispatching, setDispatching] = useState(null);
  const [destination, setDestination] = useState('');

  const dispatch = (e) => {
    e.preventDefault();
    if (!destination.trim()) return toast.error('Enter pickup location.');
    setFleet((prev) =>
      prev.map((unit) =>
        unit.id === dispatching.id ? { ...unit, location: destination.trim(), status: 'EN_ROUTE', eta: '9 min' } : unit,
      ),
    );
    toast.success(`${dispatching.id} dispatched to ${destination.trim()}.`);
    setDispatching(null);
    setDestination('');
  };

  const setAvailable = (id) => {
    setFleet((prev) => prev.map((u) => (u.id === id ? { ...u, status: 'AVAILABLE', location: 'Central Medical Campus', eta: '—' } : u)));
    toast.success(`${id} returned to standby.`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-sm font-bold text-teal-700">Emergency Logistics</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">Ambulance &amp; Fleet Dispatch</h2>
        <p className="mt-1.5 text-sm text-navy-700">Track ALS, BLS, and ICU-on-wheels units with live dispatch status and ETA.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-success"><Ambulance size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Available Units</p><p className="mt-1 text-2xl font-extrabold text-success">{fleet.filter((u) => u.status === 'AVAILABLE').length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-warning"><Navigation size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">En Route / On Scene</p><p className="mt-1 text-2xl font-extrabold text-warning">{fleet.filter((u) => ['EN_ROUTE', 'ON_SCENE'].includes(u.status)).length}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-50 text-navy-700"><MapPin size={22} /></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-navy-500">Total Fleet</p><p className="mt-1 text-2xl font-extrabold">{fleet.length}</p></div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {fleet.map((unit) => (
          <Card key={unit.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700">{unit.id}</span>
                  <h3 className="font-display text-lg font-bold text-ink">{unit.type}</h3>
                </div>
                <Badge tone={TONE[unit.status]}>{unit.status.replaceAll('_', ' ')}</Badge>
              </div>
              <p className="mt-3 text-sm text-navy-700"><strong>Crew:</strong> {unit.crew}</p>
              <p className="mt-1 text-sm text-navy-700"><strong>Location:</strong> {unit.location}</p>
              <p className="mt-1 text-sm text-navy-700"><strong>ETA:</strong> {unit.eta}</p>
            </div>
            <div className="mt-5 flex gap-2 border-t border-navy-100 pt-4">
              {unit.status === 'AVAILABLE' && (
                <Button className="min-h-9 px-4 text-xs" onClick={() => setDispatching(unit)}>
                  <Plus size={15} aria-hidden="true" /> Dispatch Unit
                </Button>
              )}
              {['EN_ROUTE', 'ON_SCENE'].includes(unit.status) && (
                <Button variant="secondary" className="min-h-9 px-4 text-xs" onClick={() => setAvailable(unit.id)}>
                  Return to Standby
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(dispatching)} title={`Dispatch ${dispatching?.id || 'Unit'}`} onClose={() => setDispatching(null)}>
        <form onSubmit={dispatch} className="space-y-4">
          <Input label="Pickup Address / Landmark" placeholder="e.g. 240 Harbor Blvd, Apt 4B" value={destination} onChange={(e) => setDestination(e.target.value)} required />
          <Button type="submit" className="w-full">Confirm Dispatch</Button>
        </form>
      </Modal>
    </div>
  );
}
