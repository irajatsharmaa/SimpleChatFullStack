import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { Layout, Field } from './shared';

export default function Register() {
  const navigate = useNavigate();

  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const { username, phone, email, password } = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await api('/register', { method: 'POST', body: { username, phone, password, ...(email && { email }) } });
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Layout title="Register" subtitle="Please register to log in." onSubmit={handleSubmit}
      footer={<>Already have an account? <Link className="font-semibold text-[#1c3649]" to="/login">Sign in</Link></>}>
      <Field icon="user" label="Username" name="username" autoComplete="username" required />
      <Field icon="mail" label="Email (optional)" name="email" type="email" autoComplete="email" />
      <Field icon="phone" label="Mobile number" name="phone" type="tel" autoComplete="tel"
        pattern="\+?[0-9 ]{10,15}" title="10 to 15 digits" required />
      <Field icon="lock" label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      {error && <p role="alert" className="text-[13px] text-red-600">{error}</p>}
            <button className="mt-2 cursor-pointer rounded-full bg-[#1c3649] py-3 font-medium text-white">Sign up</button>
    </Layout>
  );
}
