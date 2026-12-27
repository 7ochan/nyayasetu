import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router';
import { Brand } from '../../components/Layout';
import { Button, Load } from '../../components/ui';
import { api, useApi } from '../../lib/api';
import { AdminDirectory, ServiceEditor } from './AdminDirectory';
import { AdminRequests } from './AdminRequests';
import { AdminRights, RightEditor } from './AdminRights';
import { Login } from './Login';
import { Overview } from './Overview';

export default function Admin() {
  const session = useApi<{ email: string | null }>('/admin/session');
  const [email, setEmail] = useState<string | null>();
  useEffect(() => setEmail(session.data?.email), [session.data]);

  // Any admin page that gets a 401 (for example, an expired session) returns to the login form.
  const onExpired = useCallback(() => setEmail(null), []);
  useEffect(() => {
    window.addEventListener('admin-session-expired', onExpired);
    return () => window.removeEventListener('admin-session-expired', onExpired);
  }, [onExpired]);

  if (session.error || email === undefined) return <div className="shell py-10"><Load state={{ ...session, data: undefined }}>{() => null}</Load></div>;
  return (
    <Routes>
      <Route path="login" element={email ? <AfterLogin /> : <Login onLogin={setEmail} />} />
      <Route element={email ? <AdminLayout email={email} onLogout={onExpired} /> : <RedirectToLogin />}>
        <Route index element={<Overview />} />
        <Route path="requests" element={<AdminRequests />} />
        <Route path="directory" element={<AdminDirectory />} />
        <Route path="directory/:id" element={<ServiceEditor />} />
        <Route path="rights" element={<AdminRights />} />
        <Route path="rights/:id" element={<RightEditor />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}

/** Goes to the page that was asked for before the login form appeared. */
function AfterLogin() {
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/admin';
  return <Navigate to={from} replace />;
}

function RedirectToLogin() {
  const { pathname } = useLocation();
  return <Navigate to="/admin/login" replace state={{ from: pathname }} />;
}

function AdminLayout({ email, onLogout }: { email: string; onLogout: () => void }) {
  const [failed, setFailed] = useState(false);
  const logout = () =>
    api('/admin/logout', { method: 'POST' }).then(onLogout, () => setFailed(true));
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="on-navy bg-navy-950 text-white">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <div className="flex items-center gap-3">
            <Link to="/admin" aria-label="Admin overview"><Brand light /></Link>
            <span className="border-l border-navy-700 pl-3 text-navy-100">Admin</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <span className="text-navy-100">{email}</span>
            <Link to="/" className="underline underline-offset-4">View website</Link>
            <button type="button" onClick={logout} className="underline underline-offset-4">Log out</button>
          </div>
        </div>
        {failed && <p role="alert" className="shell pb-3 text-sm">Could not log out because the server did not respond. Please try again.</p>}
      </header>
      <nav aria-label="Admin" className="border-b border-line bg-white">
        <div className="shell flex gap-6 overflow-x-auto">
          {[['/admin', 'Overview'], ['/admin/requests', 'Requests'], ['/admin/directory', 'Directory'], ['/admin/rights', 'Rights guides']].map(([to, label]) => (
            <NavLink key={to} to={to!} end={to === '/admin'} className={({ isActive }) => `border-b-2 py-3 font-medium whitespace-nowrap ${isActive ? 'border-navy-900 text-navy-900' : 'border-transparent text-muted hover:text-navy-900'}`}>
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      <main className="shell flex-1 py-8"><Outlet /></main>
    </div>
  );
}

export function AdminHeading({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {action}
    </div>
  );
}

/** Asks before deleting. The native dialog handles focus and the Escape key. */
export function ConfirmDelete({ what, onConfirm, onCancel }: { what: string; onConfirm: () => Promise<void>; onCancel: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <dialog
      ref={(element) => { if (element && !element.open) element.showModal(); }}
      onCancel={(event) => { event.preventDefault(); onCancel(); }}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-md border border-line p-6 text-ink backdrop:bg-navy-950/50"
    >
      <h2 id="confirm-title" className="text-xl font-bold">Delete {what}?</h2>
      <p className="mt-2 text-muted">This cannot be undone.</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" disabled={busy} onClick={() => { setBusy(true); void onConfirm().finally(() => setBusy(false)); }}>Delete</Button>
      </div>
    </dialog>
  );
}
