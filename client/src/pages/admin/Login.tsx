import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { FormErrors, TextField } from '../../components/form';
import { Brand } from '../../components/Layout';
import { Button } from '../../components/ui';
import { api, toApiError, type ApiError } from '../../lib/api';
import { usePageTitle } from '../../lib/format';

export function Login({ onLogin }: { onLogin: (email: string) => void }) {
  usePageTitle('Admin login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const user = await api<{ email: string }>('/admin/login', { method: 'POST', body: { email, password } });
      onLogin(user.email);
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" aria-label="NyayaSetu home" className="inline-block"><Brand /></Link>
        <form onSubmit={submit} noValidate className="mt-6 space-y-5 rounded-md border border-line bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight">Admin login</h1>
          <FormErrors error={error} labels={{}} />
          <TextField id="email" label="Email" type="email" autoComplete="username" value={email} error={error?.fields.email} onChange={(e) => setEmail(e.target.value)} />
          <TextField id="password" label="Password" type="password" autoComplete="current-password" value={password} error={error?.fields.password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
        </form>
        <p className="mt-4 text-sm text-muted">Demo login details are in the project’s README file.</p>
      </div>
    </main>
  );
}
