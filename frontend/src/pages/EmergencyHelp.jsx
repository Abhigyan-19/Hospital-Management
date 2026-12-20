import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Copy,
  Flame,
  HeartPulse,
  LocateFixed,
  MapPin,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  ShieldAlert,
  Square,
  Trash2,
  Wind,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { emergencyService } from '../api/emergencyService';
import { apiErrorMessage } from '../api/errorMessage';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/ui';

const HOSPITAL_EMERGENCY_PHONE = '+917890100849';
const HOSPITAL_EMERGENCY_DISPLAY = '+91 78901 00849';

const QUICK_EMERGENCIES = [
  { label: 'Chest Pain', detail: 'Severe chest pain or pressure', icon: HeartPulse, tone: 'border-red-200 bg-red-50 text-red-900 hover:bg-red-100' },
  { label: 'Breathing Trouble', detail: 'Difficulty breathing / shortness of breath', icon: Wind, tone: 'border-red-200 bg-red-50 text-red-900 hover:bg-red-100' },
  { label: 'Stroke / Weakness', detail: 'Sudden numbness, confusion, or slurred speech', icon: Activity, tone: 'border-amber-200 bg-amber-50 text-amber-950 hover:bg-amber-100' },
  { label: 'Severe Bleeding', detail: 'Heavy uncontrolled bleeding', icon: AlertTriangle, tone: 'border-red-200 bg-red-50 text-red-900 hover:bg-red-100' },
  { label: 'Fall / Injury', detail: 'Major fall, head injury, or suspected fracture', icon: ShieldAlert, tone: 'border-amber-200 bg-amber-50 text-amber-950 hover:bg-amber-100' },
  { label: 'High Fever / Seizure', detail: 'High fever, seizure, or fainting episode', icon: Flame, tone: 'border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100' },
];

const SEVERITY_LEVELS = [
  { id: 'CRITICAL', label: 'Critical (Immediate)', color: 'bg-danger text-white border-danger' },
  { id: 'URGENT', label: 'Urgent (Severe)', color: 'bg-warning text-white border-warning' },
  { id: 'MODERATE', label: 'Moderate', color: 'bg-teal-700 text-white border-teal-700' },
];

export default function EmergencyHelp() {
  const [requests, setRequests] = useState([]);
  const [severity, setSeverity] = useState('CRITICAL');
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Live GPS location state
  const [location, setLocation] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');

  // Voice dictation state (text transcript)
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  // Voice memo recording state (actual audio blob)
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioClip, setAudioClip] = useState(null); // { url, seconds, sizeKb }
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  const watchIdRef = useRef(null);

  const loadRequests = async () => {
    setLoading(true);
    setLoadError('');
    try {
      setRequests(await emergencyService.listMine());
    } catch (requestError) {
      const msg = String(requestError?.response?.data?.message || requestError?.message || '');
      if (requestError?.response?.status === 404 || /no static resource/i.test(msg)) {
        // Backend service hasn't deployed /urgent-help/me yet; keep screen clean
        setRequests([]);
        setLoadError('');
      } else {
        setLoadError(apiErrorMessage(requestError, 'Urgent-help requests could not be loaded.'));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();

    // Auto-start live GPS tracking as soon as Urgent Help is opened
    if (navigator.geolocation) {
      setLocLoading(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy || 0),
            mapsUrl: `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`,
          });
          setLocError('');
          setLocLoading(false);
        },
        (err) => {
          setLocLoading(false);
          setLocError(
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied. Enable location access in your browser to share live GPS.'
              : 'Waiting for GPS signal. Tap "Refresh Live Location" to retry.',
          );
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 },
      );
    }

    return () => {
      if (watchIdRef.current != null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore */ }
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current?.state === 'recording') {
        try { mediaRecorderRef.current.stop(); } catch { /* ignore */ }
      }
    };
  }, []);

  const pickQuickEmergency = (item) => {
    setReason(item.label);
    setDetails((prev) => (prev.trim() ? prev : item.detail));
    toast.success(`Selected: ${item.label}`);
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      const msg = 'Location services are not supported by this browser.';
      setLocError(msg);
      toast.error(msg);
      return;
    }
    setLocLoading(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
          mapsUrl: `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`,
        });
        setLocLoading(false);
        toast.success('Live GPS location attached.');
      },
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Enable location access in browser settings.'
            : 'Unable to determine GPS location right now.';
        setLocError(msg);
        setLocLoading(false);
        toast.error(msg);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  };

  const toggleVoiceDictation = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Voice-to-text is not supported in this browser. Try Chrome/Edge or use Record Voice Memo.');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = document.documentElement.lang === 'hi' ? 'hi-IN' : 'en-US';
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      toast.error('Microphone error. Check browser microphone permission.');
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (!transcript) return;
      if (!reason.trim()) setReason(transcript.slice(0, 120));
      else setDetails((prev) => (prev ? `${prev} ${transcript}` : transcript).slice(0, 1000));
      toast.success('Voice transcribed into the form.');
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast.error('Audio recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioClip({ url, seconds: recordSeconds, sizeKb: Math.max(1, Math.round(blob.size / 1024)) });
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        setRecording(false);
        toast.success('Voice recording ready to attach.');
      };
      mediaRecorderRef.current = recorder;
      setRecordSeconds(0);
      setAudioClip(null);
      recorder.start();
      setRecording(true);
      timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      toast.error('Microphone access denied. Please allow microphone permission.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const copyEmergencySummary = async () => {
    const parts = [
      `URGENT [${severity}]: ${reason.trim() || 'Immediate medical assistance needed'}`,
      details.trim() ? `Details: ${details.trim()}` : null,
      location ? `Live Location: ${location.mapsUrl} (±${location.accuracy}m)` : null,
      audioClip ? `Voice memo recorded (${audioClip.seconds}s)` : null,
      `Hospital Helpline: ${HOSPITAL_EMERGENCY_DISPLAY}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join('\n'));
      toast.success('Emergency alert copied for SMS / WhatsApp.');
    } catch {
      toast.error('Unable to copy to clipboard.');
    }
  };

  const emergencySmsBody = encodeURIComponent(
    [
      `URGENT [${severity}]: ${reason.trim() || 'Immediate medical help needed'}`,
      details.trim() ? details.trim() : null,
      location ? `GPS Location: ${location.mapsUrl} (±${location.accuracy}m)` : null,
      audioClip ? `Voice memo recorded (${audioClip.seconds}s)` : null,
    ]
      .filter(Boolean)
      .join(' | '),
  );

  const submit = async (event) => {
    event.preventDefault();
    const finalReason = reason.trim() || (audioClip ? `Voice emergency alert (${audioClip.seconds}s)` : '');
    if (!finalReason) return toast.error('Tap an emergency button, record voice, or describe the issue.');
    setSubmitting(true);
    const enrichedDetails = [
      `Severity: ${severity}`,
      details.trim(),
      location ? `Live GPS: ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)} (±${location.accuracy}m) | Map: ${location.mapsUrl}` : '',
      audioClip ? `Voice Memo Attached: ${audioClip.seconds}s (${audioClip.sizeKb} KB — requires backend audio storage endpoint to persist raw audio)` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const request = await emergencyService.submit({
        reason: finalReason,
        details: enrichedDetails,
        ...(location ? { latitude: location.lat, longitude: location.lng } : {}),
      });
      setRequests((current) => [request, ...current]);
      setReason('');
      setDetails('');
      setAudioClip(null);
      toast.success(
        request.status === 'DEMO_ONLY_NOT_SENT'
          ? 'Demo request saved locally; hospital staff were not notified.'
          : 'Urgent request sent to hospital staff.',
      );
    } catch (error) {
      toast.error(apiErrorMessage(error, 'The urgent-help service could not accept your request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <div>
        <p className="font-bold text-danger">24/7 Urgent Support</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">Request urgent help</h2>
        <p className="mt-2 text-navy-700">
          Designed for emergencies: <strong>no typing required</strong>. Call, tap a symptom, share GPS, or record a voice message.
        </p>
      </div>

      {/* One-Tap Direct Call Banner */}
      <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-extrabold">Immediate danger? Tap to call right now.</p>
            <p className="mt-1 text-sm">
              For security, browsers require one tap to place a phone call instead of silently auto-dialing.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={`tel:${HOSPITAL_EMERGENCY_PHONE}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-danger px-5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
              >
                <PhoneCall size={18} aria-hidden="true" />
                Call Hospital 24/7 ({HOSPITAL_EMERGENCY_DISPLAY})
              </a>
              <a
                href={`sms:${HOSPITAL_EMERGENCY_PHONE}?body=${emergencySmsBody}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-5 text-sm font-bold text-danger transition hover:bg-red-100"
              >
                <Send size={18} aria-hidden="true" />
                Send SMS with Location
              </a>
              <a
                href="tel:112"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-5 text-sm font-bold text-danger transition hover:bg-red-100"
              >
                <PhoneCall size={18} aria-hidden="true" />
                Call Emergency (112)
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* One-Tap Symptom Tiles */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold">1. Tap what is happening (no typing needed)</h3>
          <div className="flex flex-wrap gap-2">
            {SEVERITY_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSeverity(lvl.id)}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                  severity === lvl.id ? lvl.color : 'border-navy-200 bg-white text-navy-700 hover:bg-navy-50'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_EMERGENCIES.map((item) => {
            const Icon = item.icon;
            const selected = reason === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => pickQuickEmergency(item)}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${item.tone} ${
                  selected ? 'ring-2 ring-danger ring-offset-1' : ''
                }`}
              >
                <Icon size={22} className="shrink-0" aria-hidden="true" />
                <span className="text-sm font-extrabold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Live Location & Voice Recording */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-teal-700" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold">2. Live GPS Location</h3>
              </div>
              {location && <Badge tone="success">Attached</Badge>}
            </div>
            <p className="mt-2 text-sm text-navy-700">
              Attach your live coordinates so responders can find you fast.
            </p>
            {location && (
              <div className="mt-3 rounded-xl border border-teal-100 bg-teal-50 p-3 text-xs text-teal-900">
                <p className="font-bold">
                  {location.lat.toFixed(6)}, {location.lng.toFixed(6)} (±{location.accuracy}m)
                </p>
                <a href={location.mapsUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block font-bold text-teal-800 underline">
                  Open in Google Maps
                </a>
              </div>
            )}
            {locError && <p className="mt-3 text-xs font-semibold text-danger">{locError}</p>}
          </div>
          <Button type="button" variant="secondary" className="mt-4 w-full" onClick={captureLocation} disabled={locLoading}>
            <LocateFixed size={17} aria-hidden="true" />
            {locLoading ? 'Getting GPS location…' : location ? 'Refresh Live Location' : 'Share My Live Location'}
          </Button>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {recording || listening ? <Mic size={20} className="text-danger" aria-hidden="true" /> : <MicOff size={20} className="text-teal-700" aria-hidden="true" />}
                <h3 className="font-display text-lg font-bold">3. Voice Message / Dictation</h3>
              </div>
              {recording && <Badge tone="danger">REC {recordSeconds}s</Badge>}
              {listening && !recording && <Badge tone="warning">Listening…</Badge>}
            </div>
            <p className="mt-2 text-sm text-navy-700">
              Record a voice alert or dictate speech-to-text if you cannot type.
            </p>
            {audioClip && (
              <div className="mt-3 rounded-xl border border-navy-100 bg-navy-50 p-3">
                <audio controls src={audioClip.url} className="h-9 w-full" />
                <div className="mt-2 flex items-center justify-between text-xs text-navy-600">
                  <span>Voice memo · {audioClip.seconds}s ({audioClip.sizeKb} KB)</span>
                  <button type="button" onClick={() => setAudioClip(null)} className="inline-flex items-center gap-1 font-bold text-danger">
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {recording ? (
              <Button type="button" className="bg-danger hover:bg-red-700" onClick={stopRecording}>
                <Square size={16} aria-hidden="true" /> Stop ({recordSeconds}s)
              </Button>
            ) : (
              <Button type="button" variant="secondary" onClick={startRecording}>
                <Mic size={17} aria-hidden="true" /> Record Voice Memo
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={toggleVoiceDictation}>
              {listening ? <MicOff size={17} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}
              {listening ? 'Stop Text' : 'Voice to Text'}
            </Button>
          </div>
        </Card>
      </div>

      {/* Urgent Request Form */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-extrabold">4. Confirm &amp; send alert</h3>
          <Button type="button" variant="ghost" className="min-h-9 px-3 text-xs" onClick={copyEmergencySummary}>
            <Copy size={15} aria-hidden="true" /> Copy SMS Text
          </Button>
        </div>
        <form className="mt-4 space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="mb-2 block font-bold">Emergency summary</span>
            <input
              className="min-h-11 w-full rounded-lg border border-navy-200 px-4 outline-none focus:border-teal-600"
              maxLength={120}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Tap a button above, record voice, or type briefly"
            />
          </label>
          <label className="block">
            <span className="mb-2 block font-bold">Additional details (optional)</span>
            <textarea
              className="w-full rounded-lg border border-navy-200 p-4 outline-none focus:border-teal-600"
              rows="3"
              maxLength={1000}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Allergies, current medications, or floor/landmark"
            />
          </label>
          <Button type="submit" disabled={submitting} className="w-full bg-danger hover:bg-red-700 sm:w-auto">
            <Send size={17} aria-hidden="true" />
            {submitting ? 'Sending alert…' : 'Send urgent request'}
          </Button>
        </form>
      </Card>

      {/* Request History */}
      <Card>
        <h3 className="font-display text-xl font-extrabold">Request status</h3>
        <div className="mt-4 space-y-3">
          {loadError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="font-bold text-danger">{loadError}</p>
              <Button variant="secondary" className="mt-4" onClick={loadRequests} disabled={loading}>
                Try again
              </Button>
            </div>
          )}
          {loading && (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </>
          )}
          {!loading && !loadError && requests.length === 0 && (
            <EmptyState title="No request history">
              Requests appear here after submitting an urgent alert.
            </EmptyState>
          )}
          {!loading &&
            !loadError &&
            requests.map((request) => (
              <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy-100 p-4">
                <div>
                  <p className="font-extrabold">{request.reason}</p>
                  <p className="mt-1 text-sm text-navy-700">{request.createdAt || 'Submitted time unavailable'}</p>
                  <p className="text-sm text-navy-500">{request.acknowledgement || 'No acknowledgement details provided.'}</p>
                </div>
                <span className="rounded-full bg-navy-50 px-3 py-1 text-sm font-bold text-navy-700">
                  {request.status || 'Status unavailable'}
                </span>
              </div>
            ))}
        </div>
      </Card>
    </div>
  );
}
