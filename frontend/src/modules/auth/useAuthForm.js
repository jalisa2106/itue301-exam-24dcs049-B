import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../lib/api/auth';
export function useAuthForm(isRegister) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const submit = async (values) => {
    setBusy(true); setError('');
    try {
      if (isRegister) await api.register({ ...values, phone: values.phone || undefined });
      const { token, user } = await api.login({ email: values.email, password: values.password });
      login(token, user); // LoginPage redirects once the token is set
    } catch (e) { setError(e.message); setBusy(false); }
  };
  return { busy, error, submit };
}
