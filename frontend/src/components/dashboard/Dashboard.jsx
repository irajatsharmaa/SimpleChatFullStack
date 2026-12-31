import { useAuth } from '../../AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const details = [['Username', user.username], ['Email', user.email || 'Not added'], ['Phone', user.phone]];

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-4 text-[#1c3649]">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
        <h1 className="mb-4 text-center text-2xl font-semibold">Welcome, {user.username}</h1>
        <dl className="divide-y divide-slate-200">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-500">{label}</dt>
              <dd className="break-all font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <button onClick={logout} className="mt-4 w-full cursor-pointer rounded-full bg-[#1c3649] py-3 text-white">
          Log out
        </button>
      </div>
    </main>
  );
}
