import { Link } from 'react-router-dom';
import { Layout, Field, Remember } from './shared';

export default function Login() {
  function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    console.log('login', data.username); // TODO: call your API
  }

  return (
    <Layout title="Login" subtitle="Please sign in to continue." onSubmit={handleSubmit}
      footer={<>Don’t have an account? <Link className="font-semibold text-[#1c3649]" to="/register">Sign up</Link></>}>
      <Field icon="user" label="Username" name="username" autoComplete="username" required />
      <Field icon="lock" label="Password" name="password" type="password" autoComplete="current-password" required />
      <Link className="self-end text-xs font-semibold text-[#1c3649]" to="/forgot-password">Forgot password?</Link>
      <Remember />
      <button className="mt-2 cursor-pointer rounded-full bg-[#1c3649] py-3 font-medium text-white">Sign in</button>
    </Layout>
  );
}
