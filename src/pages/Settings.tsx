import { useState, FormEvent } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';
import { Trash2, Save, Key, ShieldCheck, Heart, Egg, Droplet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const user = useStore(s => s.currentUser());
  const users = useStore(s => s.users);
  const update = useStore(s => s.updateUser);
  const del = useStore(s => s.deleteUser);
  const logout = useStore(s => s.logout);
  const push = useStore(s => s.pushToast);
  const nav = useNavigate();

  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Shared account password states
  const [eggPw, setEggPw] = useState({ old: '', new: '', confirm: '' });
  const [spermPw, setSpermPw] = useState({ old: '', new: '', confirm: '' });
  const [surrListPw, setSurrListPw] = useState({ old: '', new: '', confirm: '' });
  const [agencyPw, setAgencyPw] = useState({ old: '', new: '', confirm: '' });
  const [parentAgencyPw, setParentAgencyPw] = useState({ old: '', new: '', confirm: '' });

  if (!user) return null;

  const eggUser = users.find(u => u.id === 'egg-access');
  const spermUser = users.find(u => u.id === 'sperm-access');
  const surrListUser = users.find(u => u.id === 'surrogate-access');
  const parentAgencyUser = users.find(u => u.id === 'parent-access');
  const agencyUser = users.find(u => u.id === 'surrogate-user-1');

  const handleAdminPasswordChange = (e: FormEvent) => {
    e.preventDefault();
    if (form.oldPassword !== user.password) {
      push({ type: 'error', message: 'Current admin password is incorrect.' });
      return;
    }
    if (form.newPassword.length < 6) {
      push({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      push({ type: 'error', message: 'Passwords do not match.' });
      return;
    }
    update(user.id, { password: form.newPassword });
    setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    push({ type: 'success', message: 'Admin password updated successfully.' });
  };

  const handleSharedPasswordChange = (e: FormEvent, targetUser: any, pwState: any, setPwState: any, label: string) => {
    e.preventDefault();
    if (!targetUser) return;
    if (pwState.old !== targetUser.password) {
      push({ type: 'error', message: `Current ${label} password is incorrect.` });
      return;
    }
    if (pwState.new.length < 6) {
      push({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwState.new !== pwState.confirm) {
      push({ type: 'error', message: 'Passwords do not match.' });
      return;
    }
    update(targetUser.id, { password: pwState.new });
    setPwState({ old: '', new: '', confirm: '' });
    push({ type: 'success', message: `${label} password updated successfully.` });
  };

  return (
    <div className="space-y-6 max-w-4xl pb-12">
      <h1 className="text-3xl font-black text-maroon">Settings</h1>

      {/* Admin Account Section */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-pink-100 card-shadow p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-maroon text-lg">Admin Account Password</h2>
            <p className="text-xs text-gray-500">Change your administrative login password</p>
          </div>
        </div>

        <form onSubmit={handleAdminPasswordChange} className="space-y-4">
          <div>
            <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Current Admin Password</label>
            <div className="relative max-w-sm">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="password" required value={form.oldPassword}
                onChange={e => setForm({ ...form, oldPassword: e.target.value })}
                placeholder="••••••••" autoComplete="current-password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-pink-100 focus:border-pink-500 outline-none"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">
            <Field label="New Password" value={form.newPassword} onChange={v => setForm({ ...form, newPassword: v })} />
            <Field label="Confirm New Password" value={form.confirmPassword} onChange={v => setForm({ ...form, confirmPassword: v })} />
          </div>
          <button type="submit"
            className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-sm shadow-lg shadow-pink-500/20 hover:opacity-95 transition">
            <Save className="w-4 h-4" /> Update Admin Password
          </button>
        </form>
      </motion.section>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Egg Donor Access */}
        <PortalSettingsSection
          title="Egg Donor Portal"
          icon={Egg}
          color="pink"
          user={eggUser}
          pw={eggPw}
          setPw={setEggPw}
          onSave={(e: FormEvent) => handleSharedPasswordChange(e, eggUser, eggPw, setEggPw, 'Egg Donor')}
        />

        {/* Sperm Donor Access */}
        <PortalSettingsSection
          title="Sperm Donor Portal"
          icon={Droplet}
          color="sky"
          user={spermUser}
          pw={spermPw}
          setPw={setSpermPw}
          onSave={(e: FormEvent) => handleSharedPasswordChange(e, spermUser, spermPw, setSpermPw, 'Sperm Donor')}
        />

        {/* Surrogate Access */}
        <PortalSettingsSection
          title="Surrogate Portal"
          icon={Heart}
          color="emerald"
          user={surrListUser}
          pw={surrListPw}
          setPw={setSurrListPw}
          onSave={(e: FormEvent) => handleSharedPasswordChange(e, surrListUser, surrListPw, setSurrListPw, 'Surrogate Directory')}
        />

        {/* Parent & Agency Access */}
        <PortalSettingsSection
          title="Parent & Agency Access"
          icon={Key}
          color="rose"
          user={parentAgencyUser}
          pw={parentAgencyPw}
          setPw={setParentAgencyPw}
          onSave={(e: FormEvent) => handleSharedPasswordChange(e, parentAgencyUser, parentAgencyPw, setParentAgencyPw, 'Parent & Agency Access')}
        />

        {/* Agency Agreement Access */}
        <PortalSettingsSection
          title="Surrogate & Agency Agreement"
          icon={Save}
          color="teal"
          user={agencyUser}
          pw={agencyPw}
          setPw={setAgencyPw}
          onSave={(e: FormEvent) => handleSharedPasswordChange(e, agencyUser, agencyPw, setAgencyPw, 'Agency Agreement')}
        />
      </div>

      {user.role !== 'admin' && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-rose-200 card-shadow p-6">
          <div className="flex items-center gap-2 mb-4">
            <Trash2 className="w-5 h-5 text-rose-600" />
            <h2 className="font-bold text-rose-700">Danger Zone</h2>
          </div>
          <div className="text-sm text-gray-600 mb-3">Delete your account permanently.</div>
          <button onClick={() => {
            if (!confirm('Delete your account? This cannot be undone.')) return;
            del(user.id);
            logout();
            nav('/');
          }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white font-semibold text-sm hover:bg-rose-700">
            <Trash2 className="w-4 h-4" /> Delete account
          </button>
        </motion.section>
      )}
    </div>
  );
}

function PortalSettingsSection({ title, icon: Icon, color, user, pw, setPw, onSave }: any) {
  const bgClass = color === 'pink' ? 'bg-pink-100' : color === 'sky' ? 'bg-sky-100' : color === 'emerald' ? 'bg-emerald-100' : color === 'rose' ? 'bg-rose-100' : 'bg-teal-100';
  const textClass = color === 'pink' ? 'text-pink-600' : color === 'sky' ? 'text-sky-600' : color === 'emerald' ? 'text-emerald-600' : color === 'rose' ? 'text-rose-600' : 'text-teal-600';

  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-pink-50 card-shadow p-5 flex flex-col">
      <div className="flex items-center gap-2 mb-5">
        <div className={`w-9 h-9 rounded-lg ${bgClass} flex items-center justify-center ${textClass}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-maroon text-sm">{title}</h3>
          {user && <div className="text-[10px] text-gray-400 font-mono">{user.email}</div>}
        </div>
      </div>

      <form onSubmit={onSave} className="space-y-3 flex-1">
        <div>
          <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Current Password</label>
          <input
            type="password" required value={pw.old}
            onChange={e => setPw({ ...pw, old: e.target.value })}
            placeholder="••••••••"
            className="w-full px-3 py-2 rounded-xl border border-pink-50 focus:border-pink-500 outline-none text-sm bg-gray-50/50"
          />
        </div>
        <div className="grid grid-cols-1 gap-3">
          <Field label="New Password" value={pw.new} onChange={v => setPw({ ...pw, new: v })} />
          <Field label="Confirm Password" value={pw.confirm} onChange={v => setPw({ ...pw, confirm: v })} />
        </div>
        <button type="submit" className={`mt-2 w-full py-2.5 rounded-xl font-bold text-xs text-white transition shadow-lg ${
          color === 'pink' ? 'bg-pink-500 hover:bg-pink-600 shadow-pink-500/20'
          : color === 'sky' ? 'bg-sky-500 hover:bg-sky-600 shadow-sky-500/20'
          : color === 'rose' ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/20'
          : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
        }`}>
          Update {title}
        </button>
      </form>
    </motion.section>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">{label}</label>
      <input
        type="password"
        required
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="••••••••"
        className="w-full px-3 py-2 rounded-xl border border-pink-50 focus:border-pink-500 outline-none text-sm bg-gray-50/50"
      />
    </div>
  );
}
