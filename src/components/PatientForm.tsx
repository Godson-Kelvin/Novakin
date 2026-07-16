import { useRef, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  User as UserIcon, Mail, Lock, Cake, Droplets, MapPin, Phone, Briefcase, Calendar,
  Camera, UserRound, Users as UsersIcon, Save, ClipboardList, Ruler, Weight, Activity, Home,
} from 'lucide-react';
import type { User, UserRole, LabChecklist, PatientCategory } from '../store/useStore';
import { CATEGORY_META } from '../store/useStore';
import Checklist from './Checklist';

interface Props {
  onSubmit: (data: Omit<User, 'id' | 'createdAt'>) => void;
  submitLabel?: string;
}

function makeDefaultChecklist(role: UserRole): LabChecklist {
  const investigation = {
    'Haemoglobin (Hb)': false, 'Blood Group': false, 'Sickling': false,
    'Hb Electrophoresis': false, 'Full Blood Count': false, 'Blood film for mps': false,
    'FBS + 2 hours PP': false, 'OGTT': false, 'G6PD': false, 'Stool RE': false,
    'Urine RE': false, 'Urine Culture and Sensitivity': false, 'Blood Culture and Sensitivity': false,
    'Glucose Profile': false, 'Other': false,
  };
  const infectionScreen = {
    'HIV (1+2) antibodies': false, 'HBsAg': false, 'HCV': false, 'VDRL': false,
    'Rubella': false, 'CMV': false, 'Herpes Simplex Virus antibodies': false,
    'HVS for Culture & Sensitivity': false, 'Endocervical Swab for Culture & Sensitivity': false,
    'TPHA': false, 'Wound swab for Culture & Sensitivity': false, 'Pap Smear': false,
    'VIA': false, 'Other': false,
  };
  const hormoneProfile = {
    'Serum AMH': false, 'Serum LH': false, 'Serum FSH': false, 'Serum Free T4, T3': false,
    'Serum TSH': false, 'Serum Prolactin': false, 'Serum Testosterone': false,
    'Serum SHBG': false, 'Serum DHEAS': false, 'Fasting Insulin': false, 'Screen Progesterone': false,
    'Serum B-h CG': false, 'Serum E2': false, 'Serum E3': false, 'AFP': false,
    'Ca 125': false, 'PSA': false, 'Other': false,
  };
  const biochemistry = {
    'Liver Function Test': false, 'Renal Function Test': false, 'Uric Acid': false,
    'Lipid Profile': false, 'Urea': false, 'Creatinine': false, 'Serum Protein': false, 'Other': false,
  };
  const base: LabChecklist = { investigation, infectionScreen, hormoneProfile, biochemistry };
  if (role === 'man') base.semenAnalysis = { 'Semen Analysis': false };
  return base;
}

export default function PatientForm({ onSubmit, submitLabel = 'Add Patient' }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const fileRef2 = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState<UserRole>('man');
  const [category, setCategory] = useState<PatientCategory>('sperm-donor');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [photo2, setPhoto2] = useState<string | undefined>(undefined);
  const [checklist, setChecklist] = useState<LabChecklist>(makeDefaultChecklist('man'));
  const [form, setForm] = useState({
    name: '', email: '', password: 'password1', age: '',
    location: '', address: '', bloodGroup: '',
    height: '', weight: '',
    phone: '', occupation: '', bio: '',
    availability: 'Available' as 'Available' | 'Busy' | 'Consultation',
    dateOfForm: new Date().toISOString().slice(0, 10),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const bmi = useMemo(() => {
    const h = Number(form.height), w = Number(form.weight);
    if (!h || !w) return null;
    const m = h / 100;
    return Math.round((w / (m * m)) * 10) / 10;
  }, [form.height, form.weight]);

  const bmiCategory = useMemo(() => {
    if (!bmi) return null;
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-sky-600 bg-sky-50' };
    if (bmi < 25) return { label: 'Normal', color: 'text-emerald-600 bg-emerald-50' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-amber-600 bg-amber-50' };
    return { label: 'Obese', color: 'text-rose-600 bg-rose-50' };
  }, [bmi]);

  const changeRole = (r: UserRole) => {
    setRole(r);
    setChecklist(makeDefaultChecklist(r));
    // Auto-align category
    if (r === 'man') setCategory('sperm-donor');
    else setCategory('egg-donor');
  };

  const toggleItem = (cat: keyof LabChecklist, key: string) => {
    const group = { ...(checklist[cat] ?? {}) } as Record<string, boolean>;
    group[key] = !group[key];
    setChecklist({ ...checklist, [cat]: group });
  };

  const onPhoto = (file: File, slot: 1 | 2) => {
    if (file.size > 2_000_000) { alert('Image must be under 2MB.'); return; }
    const r = new FileReader();
    r.onload = () => {
      if (slot === 1) setPhoto(r.result as string);
      else setPhoto2(r.result as string);
    };
    r.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Required';
    if (!form.email.trim()) errs.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password || form.password.length < 6) errs.password = 'Min 6 characters';
    if (!form.age) errs.age = 'Required';
    if (!form.location.trim()) errs.location = 'Required';
    if (!form.bloodGroup) errs.bloodGroup = 'Required';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    onSubmit({
      role, category,
      name: form.name.trim(), email: form.email.trim(), password: form.password,
      age: Number(form.age),
      location: form.location.trim(), address: form.address.trim(),
      bloodGroup: form.bloodGroup,
      height: form.height ? Number(form.height) : undefined,
      weight: form.weight ? Number(form.weight) : undefined,
      bmi: bmi ?? undefined,
      phone: form.phone.trim(), occupation: form.occupation.trim(), bio: form.bio.trim(),
      availability: form.availability,
      dateOfForm: form.dateOfForm,
      photo, photo2, checklist,
    });
  };

  // Categories available for current role
  const catOptions: PatientCategory[] = role === 'man'
    ? ['sperm-donor', 'patient']
    : ['egg-donor', 'surrogate', 'patient'];

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* Role selector */}
      <div className="flex flex-wrap gap-3">
        <div className="flex bg-white rounded-xl border border-pink-200 p-1">
          {(['man', 'woman'] as const).map(r => (
            <button key={r} type="button" onClick={() => changeRole(r)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize flex items-center gap-2 ${
                role === r ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white' : 'text-gray-600'
              }`}>
              {r === 'man' ? <UserRound className="w-4 h-4" /> : <UsersIcon className="w-4 h-4" />}
              {r}
            </button>
          ))}
        </div>

        {/* Category selector */}
        <div className="flex bg-white rounded-xl border border-pink-200 p-1 flex-wrap">
          {catOptions.map(c => {
            const meta = CATEGORY_META[c];
            return (
              <button key={c} type="button" onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 ${
                  category === c ? `bg-gradient-to-r ${meta.color} text-white` : 'text-gray-600'
                }`}>
                <span>{meta.icon}</span> {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-pink-100 card-shadow p-5">
        <div className="flex items-center gap-2 mb-4">
          <UserIcon className="w-5 h-5 text-pink-600" />
          <h3 className="font-bold text-maroon">Patient Details</h3>
        </div>

        {/* Photos — two required for visitor display */}
        <div className="mb-5">
          <div className="text-xs uppercase font-semibold text-gray-500 mb-2 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-pink-600" /> Patient Photos (upload two)
          </div>
          <div className="grid grid-cols-2 gap-4">
            <PhotoSlot
              label="Photo 1 — Primary"
              photo={photo}
              onPick={() => fileRef.current?.click()}
              onRemove={() => setPhoto(undefined)}
              inputRef={fileRef}
              onChange={f => onPhoto(f, 1)}
            />
            <PhotoSlot
              label="Photo 2 — Secondary"
              photo={photo2}
              onPick={() => fileRef2.current?.click()}
              onRemove={() => setPhoto2(undefined)}
              inputRef={fileRef2}
              onChange={f => onPhoto(f, 2)}
            />
          </div>
          <div className="text-[11px] text-gray-500 mt-2">
            Both photos will be visible in the visitor directory. Max 2MB each.
          </div>
        </div>

        {/* Fields */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <F icon={UserIcon} label="Name of Patient *" value={form.name} err={errors.name}
            onChange={v => setForm({ ...form, name: v })} />
          <F icon={Calendar} type="date" label="Date *" value={form.dateOfForm}
            onChange={v => setForm({ ...form, dateOfForm: v })} />
          <F icon={Cake} type="number" label="Age *" value={form.age} err={errors.age}
            onChange={v => setForm({ ...form, age: v })} />
          <F icon={Mail} type="email" label="Email *" value={form.email} err={errors.email}
            onChange={v => setForm({ ...form, email: v })} />
          <F icon={Lock} type="password" label="Password *" value={form.password} err={errors.password}
            onChange={v => setForm({ ...form, password: v })} />
          <F icon={Droplets} label="Blood Group *" value={form.bloodGroup} err={errors.bloodGroup}
            options={['O+','O-','A+','A-','B+','B-','AB+','AB-']}
            onChange={v => setForm({ ...form, bloodGroup: v })} />

          <F icon={Ruler} type="number" label="Height (cm)" value={form.height}
            onChange={v => setForm({ ...form, height: v })} />
          <F icon={Weight} type="number" label="Weight (kg)" value={form.weight}
            onChange={v => setForm({ ...form, weight: v })} />
          <div>
            <div className="text-xs uppercase font-semibold text-gray-500 mb-1 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-pink-600" /> BMI (auto)
            </div>
            <div className="p-2.5 rounded-xl bg-pink-50 border border-pink-100 flex items-center gap-2">
              <span className="text-lg font-black text-maroon">{bmi ?? '—'}</span>
              {bmiCategory && (
                <span className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full font-bold ${bmiCategory.color}`}>
                  {bmiCategory.label}
                </span>
              )}
            </div>
          </div>

          <F icon={MapPin} label="Location / City *" value={form.location} err={errors.location}
            onChange={v => setForm({ ...form, location: v })} />
          <F icon={Home} label="House Address" value={form.address}
            onChange={v => setForm({ ...form, address: v })} />
          <F icon={Phone} label="Phone (admin only)" value={form.phone}
            onChange={v => setForm({ ...form, phone: v })} />
          <F icon={Briefcase} label="Occupation" value={form.occupation}
            onChange={v => setForm({ ...form, occupation: v })} />
          <F icon={UserIcon} label="Availability" value={form.availability}
            options={['Available', 'Busy', 'Consultation']}
            onChange={v => setForm({ ...form, availability: v as any })} />
        </div>

        <div className="mt-3">
          <div className="text-xs uppercase font-semibold text-gray-500 mb-1">Bio / Notes</div>
          <textarea rows={2} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
            className="w-full p-3 rounded-xl border border-pink-200 focus:border-pink-500 outline-none"
            placeholder="Clinical notes, referrals, previous history..." />
        </div>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="flex items-center gap-2 mb-3">
          <ClipboardList className="w-5 h-5 text-pink-600" />
          <h3 className="font-bold text-maroon">Lab Info — Investigations Ordered</h3>
        </div>
        <Checklist checklist={checklist} onToggle={toggleItem} />
      </motion.section>

      <div className="flex justify-end">
        <button type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-sm">
          <Save className="w-4 h-4" /> {submitLabel}
        </button>
      </div>
    </form>
  );
}

interface PhotoSlotProps {
  label: string;
  photo?: string;
  onPick: () => void;
  onRemove: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (file: File) => void;
}
function PhotoSlot({ label, photo, onPick, onRemove, inputRef, onChange }: PhotoSlotProps) {
  return (
    <div className="relative bg-white rounded-2xl border border-pink-100 p-3 card-shadow">
      <div className="text-[10px] uppercase tracking-wide font-bold text-pink-600 mb-2">{label}</div>
      <div
        onClick={onPick}
        className="aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-pink-50 to-rose-100 border-2 border-dashed border-pink-200 cursor-pointer hover:border-pink-400 transition flex items-center justify-center relative group"
      >
        {photo ? (
          <>
            <img src={photo} alt="preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
              <span className="text-white text-xs font-bold bg-black/50 px-3 py-1.5 rounded-full">Change photo</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-pink-500">
            <Camera className="w-8 h-8" />
            <span className="text-[11px] font-semibold">Click to upload</span>
          </div>
        )}
      </div>
      {photo && (
        <button type="button" onClick={onRemove}
          className="mt-2 w-full text-[11px] text-rose-600 hover:text-rose-700 font-semibold">
          Remove
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={e => e.target.files?.[0] && onChange(e.target.files[0])} />
    </div>
  );
}

interface FProps { icon: any; label: string; value: string; err?: string; type?: string; options?: string[]; onChange: (v: string) => void; }
function F({ icon: Icon, label, value, err, type, options, onChange }: FProps) {
  return (
    <div>
      <div className="text-xs uppercase font-semibold text-gray-500 mb-1 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-pink-600" /> {label}
      </div>
      {options ? (
        <select value={value} onChange={e => onChange(e.target.value)}
          className={`w-full p-2.5 rounded-xl border ${err ? 'border-rose-400' : 'border-pink-200'} focus:border-pink-500 outline-none bg-white`}>
          <option value="">—</option>
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type ?? 'text'} value={value} onChange={e => onChange(e.target.value)}
          className={`w-full p-2.5 rounded-xl border ${err ? 'border-rose-400' : 'border-pink-200'} focus:border-pink-500 outline-none`} />
      )}
      {err && <div className="text-xs text-rose-500 mt-1">{err}</div>}
    </div>
  );
}
