import { useState, useMemo } from 'react';
import { useNavigate, useParams, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowLeft, CheckCircle2, Heart,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useStore, type UserRole } from '../store/useStore';

export default function Auth() {
  const { role } = useParams<{ role: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const login = useStore(s => s.login);
  const push = useStore(s => s.pushToast);

  const validRole: UserRole =
    (role === 'admin' || role === 'visitor' || role === 'surrogate-user') ? role : 'visitor';

  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const theme = useMemo(() => {
    if (validRole === 'admin')
      return { gradient: 'from-rose-600 to-red-800', accent: 'text-rose-700', Icon: ShieldCheck, label: 'Admin Portal' };
    if (validRole === 'surrogate-user')
      return { gradient: 'from-emerald-500 to-teal-700', accent: 'text-emerald-700', Icon: Heart, label: 'Surrogate Portal' };
    return { gradient: 'from-pink-500 to-fuchsia-700', accent: 'text-pink-600', Icon: Heart, label: 'Donors & Surrogates' };
  }, [validRole]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const res = login(form.email, form.password, validRole);
    if ('error' in res) {
      push({ type: 'error', message: res.error });
      return;
    }
    push({ type: 'success', message: `Welcome, ${res.name}!` });
    const cat = searchParams.get('cat');
    const redirect = searchParams.get('redirect');
    if (redirect) {
      navigate(redirect);
      return;
    }
    navigate(
      validRole === 'admin' ? '/admin'
      : validRole === 'surrogate-user' ? '/surrogate-portal'
      : `/visitor${cat ? `?cat=${cat}` : ''}`
    );
  };

  const TIcon = theme.Icon;

  return (
    <div className="min-h-screen bg-clinic-gradient flex flex-col">
      <header className="max-w-7xl mx-auto w-full px-6 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-sm text-maroon hover:text-pink-600">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <Logo />
        <div className="w-16" />
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl card-shadow border border-pink-100 overflow-hidden"
        >
          <div className={`p-6 bg-gradient-to-br ${theme.gradient} text-white text-center`}>
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur mx-auto flex items-center justify-center mb-3">
              <TIcon className="w-8 h-8" />
            </div>
            <div className="text-xs uppercase tracking-widest opacity-90">{theme.label}</div>
            <div className="text-2xl font-black mt-1">Welcome to NovaKin</div>
          </div>

          <form onSubmit={submit} className="p-6 space-y-4">
            <div>
              <div className="relative">
                <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email" placeholder="Email address" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className={`w-full pl-11 pr-3 py-3 rounded-xl border ${errors.email ? 'border-rose-400' : 'border-pink-200'} focus:border-pink-500 focus:ring-4 focus:ring-pink-100 outline-none transition`}
                />
              </div>
              {errors.email && <div className="text-xs text-rose-500 mt-1 ml-1">{errors.email}</div>}
            </div>

            <div>
              <div className="relative">
                <Lock className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPw ? 'text' : 'password'} placeholder="Password" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className={`w-full pl-11 pr-11 py-3 rounded-xl border ${errors.password ? 'border-rose-400' : 'border-pink-200'} focus:border-pink-500 focus:ring-4 focus:ring-pink-100 outline-none transition`}
                />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <div className="text-xs text-rose-500 mt-1 ml-1">{errors.password}</div>}
            </div>

            <button type="submit"
              className={`w-full py-3.5 rounded-xl bg-gradient-to-r ${theme.gradient} text-white font-bold text-sm tracking-wide hover:opacity-95 transition flex items-center justify-center gap-2`}>
              <CheckCircle2 className="w-4 h-4" /> Log in
            </button>

            {validRole === 'visitor' && (
              <div className="text-center text-xs text-gray-500">
                Are you the admin?{' '}
                <Link to="/login/admin" className="font-semibold text-rose-700">Admin login</Link>
              </div>
            )}
            {validRole === 'admin' && (
              <div className="text-center text-xs text-gray-500">
                Not an admin?{' '}
                <Link to="/login/visitor" className="font-semibold text-pink-600">Visitor login</Link>
              </div>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
}


