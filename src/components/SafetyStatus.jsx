import { useState } from 'react';
import {
  Activity,
  Clock,
  MapPin,
  Plus,
  Radio,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Displays live safety telemetry, backend-persisted trusted contacts, and recent activity logs.
 */
export default function SafetyStatus({
  sosActive,
  instantAlerts,
  shareLocation,
  trustedContacts,
  lastLat,
  lastLng,
  contacts = [],
  recentAlerts = [],
  onAddContact,
  onDeleteContact,
}) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Family');
  const [mobile, setMobile] = useState('');
  const [contactError, setContactError] = useState('');
  const [savingContact, setSavingContact] = useState(false);

  const hasCoordinates = typeof lastLat === 'number' && typeof lastLng === 'number';
  const locationReadout =
    sosActive || shareLocation
      ? hasCoordinates
        ? `${lastLat.toFixed(4)}, ${lastLng.toFixed(4)}`
        : 'Live Coordinates Armed'
      : 'On-Demand Precision';

  const statusItems = [
    {
      label: 'Guardian Shield',
      value: sosActive ? 'Emergency Protocol Armed' : 'Active & Monitoring',
      icon: ShieldCheck,
      highlight: sosActive ? 'alert' : 'ok',
    },
    {
      label: 'Alert Channel',
      value:
        sosActive || instantAlerts
          ? 'Priority Dispatch Ready'
          : 'Standby · Encrypted',
      icon: Radio,
      highlight: sosActive || instantAlerts ? 'alert' : 'ok',
    },
    {
      label: 'Location Telemetry',
      value: locationReadout,
      icon: MapPin,
      highlight: sosActive || shareLocation ? 'alert' : 'ok',
    },
    {
      label: 'Trusted Circle',
      value: trustedContacts
        ? `${contacts.length} Contact${contacts.length === 1 ? '' : 's'} Notified`
        : `${contacts.length} Verified Contact${contacts.length === 1 ? '' : 's'}`,
      icon: Users,
      highlight: trustedContacts ? 'alert' : 'ok',
    },
  ];

  const handleAddContact = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setContactError('Enter a contact name.');
      return;
    }
    if (mobile.replace(/\D/g, '').length < 10) {
      setContactError('Enter a valid 10-digit mobile number.');
      return;
    }

    setContactError('');
    setSavingContact(true);
    try {
      await onAddContact({
        name: name.trim(),
        relation: relation.trim() || 'Trusted Ally',
        mobile: mobile.trim(),
      });
      setName('');
      setMobile('');
    } catch (err) {
      setContactError(err.message || 'Could not add contact.');
    } finally {
      setSavingContact(false);
    }
  };

  return (
    <section id="status" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-zinc-800/90 bg-[#0b0b0e] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800/80 pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-red-400 uppercase">
              <Activity className="h-3.5 w-3.5" />
              Safety Status
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              System Readiness &amp; Telemetry
            </h2>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2.5 rounded-xl border px-4 py-2 text-xs font-medium ${
              sosActive
                ? 'border-red-500/40 bg-red-500/10 text-red-200'
                : 'border-zinc-800 bg-zinc-950 text-zinc-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                sosActive ? 'bg-red-500 animate-pulse' : 'bg-emerald-400'
              }`}
            />
            <span>
              {sosActive
                ? 'Alert State: Broadcast Active'
                : 'All Protection Subsystems Nominal'}
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statusItems.map((item) => {
            const ItemIcon = item.icon;
            const isAlert = item.highlight === 'alert';

            return (
              <div
                key={item.label}
                className={`rounded-2xl border p-4 transition-colors ${
                  isAlert
                    ? 'border-red-500/35 bg-red-950/15'
                    : 'border-zinc-800/80 bg-zinc-950/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-400">
                    {item.label}
                  </span>
                  <ItemIcon
                    className={`h-4 w-4 ${
                      isAlert ? 'text-red-400' : 'text-zinc-400'
                    }`}
                    strokeWidth={1.8}
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-white">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Persisted Trusted Circle + Safety Activity Log */}
        <div className="mt-8 grid gap-6 border-t border-zinc-800/80 pt-8 lg:grid-cols-2">
          {/* Trusted Circle Management */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Trusted Circle
              </h3>
              <span className="text-xs text-zinc-500">
                {contacts.length} saved
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {contacts.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-800 px-3.5 py-4 text-center text-xs text-zinc-500">
                  No trusted contacts added yet. Add one below for SOS alerts.
                </p>
              ) : (
                contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-[#0d0d11] px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {contact.name}{' '}
                        <span className="font-normal text-zinc-500">
                          · {contact.relation}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-400">
                        {contact.mobile}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteContact(contact.id)}
                      aria-label={`Remove ${contact.name}`}
                      className="cursor-pointer rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddContact}
              className="mt-4 grid gap-2 sm:grid-cols-12"
            >
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contact name"
                className="rounded-xl border border-zinc-800 bg-[#08080a] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-red-500/60 focus:outline-none sm:col-span-4"
              />
              <input
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="Relation"
                className="rounded-xl border border-zinc-800 bg-[#08080a] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-red-500/60 focus:outline-none sm:col-span-3"
              />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Mobile number"
                className="rounded-xl border border-zinc-800 bg-[#08080a] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-red-500/60 focus:outline-none sm:col-span-3"
              />
              <button
                type="submit"
                disabled={savingContact}
                aria-label="Add trusted contact"
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-red-500/50 hover:bg-red-600 disabled:opacity-60 sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>

            {contactError && (
              <p className="mt-2 text-xs text-red-400">{contactError}</p>
            )}
          </div>

          {/* Backend Safety Event Log */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Recent Safety Log
              </h3>
              <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                <Clock className="h-3 w-3" />
                Live SQLite feed
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {recentAlerts.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-800 px-3.5 py-4 text-center text-xs text-zinc-500">
                  No recent events recorded yet. Trigger SOS or toggle an action
                  above.
                </p>
              ) : (
                recentAlerts.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-zinc-800/80 bg-[#0d0d11] px-3.5 py-2.5"
                  >
                    <p className="text-xs leading-relaxed text-zinc-300">
                      {entry.message}
                    </p>
                    <span className="shrink-0 text-[11px] text-zinc-500">
                      {formatTimestamp(entry.created_at)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
