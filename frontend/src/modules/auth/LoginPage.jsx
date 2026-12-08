import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { homeFor } from '../../lib/modules';
import { Button, ErrorState, Input } from '../../components/ui';
import { useAuthForm } from './useAuthForm';
export default function LoginPage() {
  const [isRegister, setRegister] = useState(false);
  const { busy, error, submit } = useAuthForm(isRegister);
  const { token, role } = useAuth();
  if (token) return <Navigate to={homeFor(role)} replace />;
  const onSubmit = (e) => { e.preventDefault(); submit(Object.fromEntries(new FormData(e.target))); };
  return (
    <form className="stack narrow" onSubmit={onSubmit}>
      <h1>{isRegister ? 'Create account' : 'Log in'}</h1>
      {isRegister && <><Input label="Name" name="name" required /><Input label="Phone (10 digits)" name="phone" pattern="[0-9]{10}" /></>}
      <Input label="Email" name="email" type="email" required />
      <Input label="Password" name="password" type="password" required />
      {error && <ErrorState message={error} />}
      <Button type="submit" disabled={busy}>{isRegister ? 'Create account' : 'Log in'}</Button>
      <Button variant="secondary" onClick={() => setRegister(!isRegister)}>{isRegister ? 'I have an account' : 'Register as a patient'}</Button>
    </form>
  );
}
