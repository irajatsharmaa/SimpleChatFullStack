import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { Layout, Field, Remember } from './shared';

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const { username, password, remember } = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await login({ username, password, remember: Boolean(remember) });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Layout title="Login" subtitle="Please sign in to continue." onSubmit={handleSubmit}
      footer={<>Don’t have an account? <Link className="font-semibold text-[#1c3649]" to="/register">Sign up</Link></>}>
      <Field icon="user" label="Username" name="username" autoComplete="username" required />
      <Field icon="lock" label="Password" name="password" type="password" autoComplete="current-password" required />
      <Link className="self-end text-xs font-semibold text-[#1c3649]" to="/forgot-password">Forgot password?</Link>
      <Remember />
      {error && <p role="alert" className="text-[13px] text-red-600">{error}</p>}
      <button className="mt-2 cursor-pointer rounded-full bg-[#1c3649] py-3 font-medium text-white">Sign in</button>
    </Layout>
  );
}
