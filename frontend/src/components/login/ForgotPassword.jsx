import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout, Field } from './shared';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!email && !phone) return setMessage('Enter your email or mobile number.');
    // TODO: request a reset code from your API
    setMessage('If an account matches, we’ll send a reset code.');
  }

  return (
    <Layout title="Forgot password" subtitle="Enter your email or mobile number." onSubmit={handleSubmit}
      footer={<>Remembered it? <Link className="font-semibold text-[#1c3649]" to="/login">Sign in</Link></>}>
      <Field icon="mail" label="Email" type="email" autoComplete="email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <Field icon="phone" label="Mobile number" type="tel" autoComplete="tel" value={phone}
        pattern="\+?[0-9 ]{10,15}" title="10 to 15 digits" onChange={(e) => setPhone(e.target.value)} />
      {message && <p role="status" className="text-[13px]">{message}</p>}
      <button className="mt-2 cursor-pointer rounded-full bg-[#1c3649] py-3 font-medium text-white">Send reset code</button>
    </Layout>
  );
}
