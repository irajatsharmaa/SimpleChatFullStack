import { Link, useNavigate } from 'react-router-dom';
import { Layout, Field, Remember } from './shared';

export default function Register() {
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    // TODO: create the account with your API, then:
    navigate('/login');
  }

  return (
    <Layout title="Register" subtitle="Please register to log in." onSubmit={handleSubmit}
      footer={<>Already have an account? <Link className="font-semibold text-[#1c3649]" to="/login">Sign in</Link></>}>
      <Field icon="user" label="Username" name="username" autoComplete="username" required />
      <Field icon="phone" label="Mobile number" name="phone" type="tel" autoComplete="tel"
        pattern="\+?[0-9 ]{10,15}" title="10 to 15 digits" required />
      <Field icon="lock" label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Remember />
      <button className="mt-2 cursor-pointer rounded-full bg-[#1c3649] py-3 font-medium text-white">Sign up</button>
    </Layout>
  );
}
