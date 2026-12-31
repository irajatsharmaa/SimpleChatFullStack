import { useState } from 'react';

const icons = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c0-4 3-6 7-6s7 2 7 6',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
};

export function Layout({ title, subtitle, onSubmit, children, footer }) {
  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#c9d3da] to-[#f4f4f4] p-4 font-[Poppins,system-ui,sans-serif] text-[#1c3649]">
      <div className="w-full max-w-[360px] rounded-[32px] bg-white px-6 py-8 shadow-2xl">
        {/* Replace with your own illustration: <img src={...} alt="" /> */}
        <div className="mx-auto mb-6 grid h-32 w-32 place-items-center rounded-full bg-[#dce3e8]" aria-hidden="true"><Icon name="lock" size={56} /></div>
        <h1 className="text-center text-3xl font-semibold">{title}</h1>
        <p className="mb-5 text-center text-sm">{subtitle}</p>
        <form className="flex flex-col gap-3" onSubmit={onSubmit}>{children}</form>
        <p className="mt-4 text-center text-[13px] text-slate-500">{footer}</p>
      </div>
    </main>
  );
}

function Icon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

export function Field({ icon, label, type = 'text', ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  return (
    <label className="flex items-center gap-2.5 rounded-full bg-slate-100 px-4 focus-within:ring-2 focus-within:ring-[#1c3649]">
      <Icon name={icon} />
      <input className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm outline-none" type={isPassword && show ? 'text' : type} placeholder={label} aria-label={label} {...props} />
      {isPassword && (
        <button type="button" className="cursor-pointer text-xs text-slate-500" onClick={() => setShow(!show)}>
          {show ? 'Hide' : 'Show'}
        </button>
      )}
    </label>
  );
}

export function Remember() {
  return (
    <label className="flex items-center justify-between text-xs">
      Remember me next time
      <input type="checkbox" name="remember" role="switch" defaultChecked
        className="relative h-[18px] w-[34px] cursor-pointer appearance-none rounded-full bg-slate-300 checked:bg-[#1c3649] after:absolute after:left-[3px] after:top-[3px] after:h-3 after:w-3 after:rounded-full after:bg-white after:transition-all checked:after:left-[19px]" />
    </label>
  );
}
