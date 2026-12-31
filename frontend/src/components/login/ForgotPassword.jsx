import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { Layout, Field } from './shared';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email && !phone) return setMessage('Enter your email or mobile number.');
    const { code, password } = Object.fromEntries(new FormData(e.currentTarget));
    const identity = email ? { email } : { phone };
    try {
      if (!sent) {
        const data = await api('/forgot-password', { method: 'POST', body: identity });
        setSent(true);
        setMessage(data.message);
      } else {
        await api('/reset-password', { method: 'POST', body: { ...identity, code, password } });
        navigate('/login');
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <Layout title="Forgot password" subtitle="Enter your email or mobile number." onSubmit={handleSubmit}
      footer={<>Remembered it? <Link className="font-semibold text-[#1c3649]" to="/login">Sign in</Link></>}>
      <Field icon="mail" label="Email" type="email" autoComplete="email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <Field icon="phone" label="Mobile number" type="tel" autoComplete="tel" value={phone}
        pattern="\+?[0-9 ]{10,15}" title="10 to 15 digits" onChange={(e) => setPhone(e.target.value)} />
      {sent && (
        <>
          <Field icon="lock" label="6-digit code" name="code" inputMode="numeric" maxLength={6} required />
          <Field icon="lock" label="New password" name="password" type="password" minLength={8} required />
        </>
      )}
      {message && <p role="status" className="text-[13px]">{message}</p>}
      <button className="mt-2 cursor-pointer rounded-full bg-[#1c3649] py-3 font-medium text-white">{sent ? 'Reset password' : 'Send reset code'}</button>
    </Layout>
  );
}
