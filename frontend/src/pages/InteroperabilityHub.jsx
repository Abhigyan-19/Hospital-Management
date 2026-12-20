import { useState } from 'react';
import { Code2, Copy, Lock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Card } from '../components/ui';

const FHIR_SAMPLES = {
  Patient: {
    resourceType: 'Patient',
    id: 'pat-101',
    identifier: [{ system: 'urn:sebasethu:mrn', value: 'MRN-2026-0101' }],
    name: [{ family: 'Iyer', given: ['Maya'] }],
    gender: 'female',
    birthDate: '1962-04-14',
  },
  Observation: {
    resourceType: 'Observation',
    status: 'final',
    category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs' }] }],
    code: { coding: [{ system: 'http://loinc.org', code: '59408-5', display: 'Oxygen saturation' }] },
    subject: { reference: 'Patient/pat-101' },
    valueQuantity: { value: 98, unit: '%', system: 'http://unitsofmeasure.org', code: '%' },
  },
  Encounter: {
    resourceType: 'Encounter',
    id: 'enc-501',
    status: 'in-progress',
    class: { code: 'IMP', display: 'inpatient encounter' },
    subject: { reference: 'Patient/pat-101' },
    location: [{ location: { display: 'Cardiology ICU · Room 101 · Bed 1' } }],
  },
};

export default function InteroperabilityHub() {
  const [resource, setResource] = useState('Patient');
  const jsonText = JSON.stringify(FHIR_SAMPLES[resource], null, 2);

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      toast.success(`Copied HL7 FHIR R4 ${resource} JSON.`);
    } catch {
      toast.error('Clipboard permission unavailable.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-sm font-bold text-teal-700">Standards &amp; Governance</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-ink">HL7 FHIR R4 &amp; Compliance Hub</h2>
        <p className="mt-1.5 text-sm text-navy-700">Export interoperable clinical resources and review security/privacy readiness benchmarks.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'HL7 FHIR R4', status: 'Ready', desc: 'Patient, Encounter, Observation' },
          { label: 'HIPAA / GDPR', status: 'Aligned', desc: 'RBAC, audit logs, soft delete' },
          { label: 'DICOM / PACS', status: 'Planned', desc: 'Imaging archive integration' },
          { label: 'ISO 27001 / TLS', status: 'Active', desc: 'Encrypted transit & JWT refresh' },
        ].map((item) => (
          <Card key={item.label}>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-ink">{item.label}</span>
              <Badge tone={item.status === 'Planned' ? 'warning' : 'success'}>{item.status}</Badge>
            </div>
            <p className="mt-2 text-xs text-navy-700">{item.desc}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex flex-col justify-between gap-4 border-b border-navy-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Code2 size={20} className="text-teal-700" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold">FHIR R4 Resource Inspector</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(FHIR_SAMPLES).map((key) => (
              <Button
                key={key}
                variant={resource === key ? 'primary' : 'secondary'}
                className="min-h-9 px-3.5 text-xs"
                onClick={() => setResource(key)}
              >
                {key}
              </Button>
            ))}
            <Button variant="ghost" className="min-h-9 px-3 text-xs" onClick={copyJson}>
              <Copy size={15} aria-hidden="true" /> Copy JSON
            </Button>
          </div>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-2xl bg-navy-900 p-5 text-xs leading-relaxed text-teal-100">
          {jsonText}
        </pre>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex items-start gap-3">
          <Lock size={22} className="mt-0.5 shrink-0 text-teal-700" aria-hidden="true" />
          <div>
            <h3 className="font-display font-bold text-ink">Zero-Trust Access &amp; Consent</h3>
            <p className="mt-1 text-xs leading-relaxed text-navy-700">Separate role boundaries for Admin, Doctor, Nurse, Receptionist, and Patient with 30-minute idle session expiration and immutable audit trails.</p>
          </div>
        </Card>
        <Card className="flex items-start gap-3">
          <ShieldCheck size={22} className="mt-0.5 shrink-0 text-teal-700" aria-hidden="true" />
          <div>
            <h3 className="font-display font-bold text-ink">Polyglot Storage Strategy</h3>
            <p className="mt-1 text-xs leading-relaxed text-navy-700">PostgreSQL guarantees strict relational &amp; temporal occupancy integrity; optional TDengine handles high-frequency bedside monitor time-series streams.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
