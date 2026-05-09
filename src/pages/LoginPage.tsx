import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const LoginPage: React.FC = () => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = () => {
    setError('');
    if (tab === 'login') {
      if (!email || !password) { setError('Please enter your email and password.'); return; }
      const ok = login(email, password);
      if (ok) navigate('/');
      else setError('Invalid email or password. Try alice@example.com with any password.');
    } else {
      if (!name || !email || !password) { setError('Please fill in all fields.'); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
      const ok = register(name, email, password);
      if (ok) navigate('/');
      else setError('An account with this email already exists.');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-2">
      {/* LEFT */}
      <div className="bg-[#1A1A2E] flex flex-col justify-center p-12 relative overflow-hidden">
        <div className="absolute top-[-80px] right-[-80px] w-72 h-72 rounded-full border border-white/5" />
        <div className="absolute bottom-[-60px] left-[15%] w-52 h-52 rounded-full border border-white/5" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-[#E8472A] rounded-lg flex items-center justify-center"><MapPin size={16} className="text-white" /></div>
            <span className="font-heading font-bold text-xl text-white">Stay<em className="text-[#E8472A] not-italic">Ease.</em></span>
          </div>
          <h2 className="font-heading text-3xl font-extrabold text-white leading-tight mb-3 tracking-tight">
            Your next<br /><em className="text-[#E8472A] not-italic">perfect stay</em><br />starts here.
          </h2>
          <p className="text-sm text-white/50 leading-relaxed mb-8 max-w-xs">
            Join millions of travellers who trust StayEase for unique homes, verified hosts, and seamless booking.
          </p>
          <div className="flex gap-6">
            {[['50K+', 'Listings'], ['2M+', 'Guests'], ['4.9★', 'Avg rating']].map(([v, l]) => (
              <div key={l}>
                <strong className="font-heading text-xl font-bold text-white block">{v}</strong>
                <span className="text-xs text-white/40">{l}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-xs text-white/50 mb-2">Demo accounts (any password)</p>
            <div className="flex flex-col gap-1">
              {[['alice@example.com', 'Guest'], ['julien@example.com', 'Host'], ['sarah@example.com', 'Host']].map(([e, role]) => (
                <div key={e} className="flex items-center justify-between">
                  <span className="text-xs text-white/70 font-mono">{e}</span>
                  <span className="text-[10px] text-[#E8472A] font-medium">{role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="bg-white flex flex-col justify-center px-12 py-10">
        {/* TABS */}
        <div className="flex border-b border-[#E8E8E8] mb-6">
          {(['login', 'register'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }} className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${tab === t ? 'text-[#E8472A] border-[#E8472A]' : 'text-[#888] border-transparent hover:text-[#444]'}`}>
              {t === 'login' ? 'Log in' : 'Create account'}
            </button>
          ))}
        </div>

        {/* SOCIAL */}
        <div className="flex flex-col gap-2.5 mb-5">
          {[['🇬', 'Continue with Google'], ['🅱️', 'Continue with Facebook'], ['🍎', 'Continue with Apple']].map(([icon, label]) => (
            <button key={label} onClick={() => { login('alice@example.com', 'demo'); navigate('/'); }} className="flex items-center gap-3 border border-[#E8E8E8] rounded-lg px-4 py-2.5 text-sm text-[#444] hover:bg-[#F5F5F5] transition-colors text-left w-full">
              <span className="text-base">{icon}</span> {label}
            </button>
          ))}
        </div>

        {/* DIVIDER */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px bg-[#E8E8E8]" /><span className="text-xs text-[#888]">or continue with email</span><div className="flex-1 h-px bg-[#E8E8E8]" />
        </div>

        {/* FORM */}
        <div className="flex flex-col gap-3 mb-4">
          {tab === 'register' && <Input label="FULL NAME" placeholder="Alice Morgan" value={name} onChange={e => setName(e.target.value)} />}
          <Input label="EMAIL ADDRESS" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          <Input label="PASSWORD" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
        </div>

        {error && (
          <div className="bg-[#FEF0EE] border border-[#E8472A]/30 text-[#E8472A] text-sm px-4 py-2.5 rounded-lg mb-4">
            {error}
          </div>
        )}

        {tab === 'login' && (
          <div className="text-right mb-4"><button className="text-sm text-[#E8472A] hover:underline">Forgot password?</button></div>
        )}

        <Button variant="primary" fullWidth size="lg" onClick={handleSubmit}>
          {tab === 'login' ? 'Log in to StayEase' : 'Create my account'}
        </Button>

        <p className="text-center text-sm text-[#888] mt-4">
          {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setTab(tab === 'login' ? 'register' : 'login'); setError(''); }} className="text-[#E8472A] font-medium hover:underline">
            {tab === 'login' ? 'Sign up free →' : 'Log in →'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
