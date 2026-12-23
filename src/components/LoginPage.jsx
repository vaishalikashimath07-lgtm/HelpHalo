import { useState } from 'react';
import { ArrowRight, IdCard, Phone, ShieldCheck } from 'lucide-react';
import { HelpHaloMark } from './Navbar';
import { authApi } from '../lib/api';

const ID_PROOF_TYPES = [
  'Aadhaar Card',
  'PAN Card',
  'Driving License',
  'Passport',
  'Voter ID',
];

/**
 * Clean, uncomplicated sign-in screen connected to HelpHalo's backend API
 * using mobile number and identity proof verification.
 */
export default function LoginPage({ onLogin }) {
  const [mobile, setMobile] = useState('');
  const [idType, setIdType] = useState(ID_PROOF_TYPES[0]);
  const [idNumber, setIdNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const digitsOnly = mobile.replace(/\D/g, '');
    const trimmedId = idNumber.trim();

    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (trimmedId.length < 4) {
      setError(`Please enter a valid ${idType} number.`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const user = await authApi.login({
        mobile: mobile.trim(),
        idType,
        idNumber: trimmedId,
      });
      onLogin(user);
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      const user = await authApi.demoLogin();
      onLogin(user);
    } catch (err) {
      setError(err.message || 'Unable to start demo session.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070709] px-4 py-10 text-white">
      {/* Subtle ambient crimson glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-red-600/[0.06] blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-zinc-800/90 bg-gradient-to-b from-[#101014] to-[#0a0a0d] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.85)] sm:p-9">
        {/* Header / Brand Identity */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-[#121216] shadow-inner">
            <HelpHaloMark className="h-6 w-6" />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
            Help<span className="text-red-500">Halo</span>
          </h1>
          <p className="mt-1 text-xs font-medium tracking-widest text-zinc-400 uppercase">
            Be Safe. Always.
          </p>
          <p className="mt-4 text-sm text-zinc-400">
            Verify your mobile number and identity proof to continue.
          </p>
        </div>

        {/* Mobile + Identity Proof Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="login-mobile"
              className="block text-xs font-medium text-zinc-300"
            >
              Mobile Number
            </label>
            <div className="relative mt-1.5">
              <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="login-mobile"
                type="tel"
                autoComplete="tel"
                disabled={submitting}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-zinc-800 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-500/60 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-id-type"
              className="block text-xs font-medium text-zinc-300"
            >
              Identity Proof Type
            </label>
            <div className="relative mt-1.5">
              <ShieldCheck className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <select
                id="login-id-type"
                disabled={submitting}
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
                className="w-full appearance-none rounded-xl border border-zinc-800 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white transition-colors focus:border-red-500/60 focus:outline-none disabled:opacity-60"
              >
                {ID_PROOF_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#0a0a0d]">
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="login-id-number"
              className="block text-xs font-medium text-zinc-300"
            >
              Identity Proof Number
            </label>
            <div className="relative mt-1.5">
              <IdCard className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="login-id-number"
                type="text"
                disabled={submitting}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder={`Enter ${idType} number`}
                className="w-full rounded-xl border border-zinc-800 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-500/60 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-950/30 px-3.5 py-2 text-xs text-red-300"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(220,38,38,0.25)] transition-colors hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{submitting ? 'Verifying...' : 'Verify & Sign In'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="mt-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-800/80" />
          <span className="text-[11px] font-medium text-zinc-500 uppercase">
            or
          </span>
          <div className="h-px flex-1 bg-zinc-800/80" />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleDemoLogin}
          className="mt-4 w-full cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          Continue with Demo Account
        </button>

        <p className="mt-6 text-center text-[11px] text-zinc-500">
          Secured by HelpHalo API · Persistent SQLite Session
        </p>
      </div>
    </div>
  );
}
