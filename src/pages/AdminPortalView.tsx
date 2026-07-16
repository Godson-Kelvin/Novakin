import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, type PatientCategory, CATEGORY_META } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search as SearchIcon, MapPin, Droplets, Cake, Ruler, Weight, Activity, Mail, Phone, Home,
  ClipboardList, ArrowLeft, ShieldCheck, Edit3, UserPlus, Briefcase, Trash2,
} from 'lucide-react';
import Modal from '../components/Modal';
import Checklist from '../components/Checklist';

export default function AdminPortalView() {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const users = useStore(s => s.users);
  const deleteUser = useStore(s => s.deleteUser);
  const push = useStore(s => s.pushToast);


  const validCategory: PatientCategory =
    category === 'egg-donor' || category === 'sperm-donor' || category === 'surrogate'
      ? category as PatientCategory
      : 'egg-donor';

  const meta = CATEGORY_META[validCategory];

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = useMemo(() =>
    users
      .filter(u => u.category === validCategory)
      .filter(u => !query || `${u.name} ${u.location ?? ''} ${u.occupation ?? ''}`.toLowerCase().includes(query.toLowerCase())),
    [users, validCategory, query]);

  const selected = users.find(u => u.id === selectedId);


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/admin')}
            className="p-2 rounded-lg bg-white border border-pink-200 text-maroon hover:border-pink-500">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${meta.color} text-white flex items-center justify-center text-2xl`}>
            {meta.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-black text-maroon">{meta.label}s Portal</h1>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full text-rose-700 bg-rose-50 border border-rose-200">
                <ShieldCheck className="w-3 h-3" /> Admin View
              </span>
            </div>
            <div className="text-sm text-gray-500">{list.length} {meta.label.toLowerCase()}{list.length !== 1 ? 's' : ''} registered · Full details visible</div>
          </div>
        </div>
        <button onClick={() => navigate('/admin/add-patient')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-sm">
          <UserPlus className="w-4 h-4" /> Add {meta.label}
        </button>
      </div>

      {/* Portal tabs */}
      <div className="flex flex-wrap gap-2">
        {(['egg-donor', 'sperm-donor', 'surrogate'] as PatientCategory[]).map(c => {
          const m = CATEGORY_META[c];
          const count = users.filter(u => u.category === c).length;
          const active = validCategory === c;
          return (
            <button key={c} onClick={() => navigate(`/admin/portal/${c}`)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
                active ? `bg-gradient-to-r ${m.color} text-white card-shadow` : 'bg-white text-gray-700 border border-pink-100 hover:border-pink-300'
              }`}>
              <span>{m.icon}</span>
              {m.label}s
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20' : 'bg-pink-100 text-pink-700'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <SearchIcon className="w-5 h-5 text-pink-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query} onChange={e => setQuery(e.target.value)}
          placeholder={`Search ${meta.label.toLowerCase()}s by name, location, occupation…`}
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-pink-200 focus:border-pink-500 outline-none" />
      </div>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        <AnimatePresence mode="popLayout">
          {list.map((u, i) => (
            <motion.div key={u.id} layout
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.03 }}
            >
              <PortalCard user={u} onView={() => setSelectedId(u.id)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {list.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <div className="text-lg font-semibold text-maroon mb-1">No {meta.label.toLowerCase()}s yet</div>
          <div className="text-sm">Add a new {meta.label.toLowerCase()} to get started.</div>
        </div>
      )}

      {/* Full profile modal (admin view) */}
      <Modal open={!!selected} onClose={() => setSelectedId(null)} size="lg">
        {selected && (
          <div className="space-y-5">
            {/* Two-photo gallery */}
            {(selected.photo || selected.photo2) && (
              <div className={`grid ${selected.photo && selected.photo2 ? 'grid-cols-2' : 'grid-cols-1'} gap-3`}>
                {selected.photo && (
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] card-shadow">
                    <img src={selected.photo} alt={`${selected.name} 1`} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded-full text-maroon">Photo 1</div>
                  </div>
                )}
                {selected.photo2 && (
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] card-shadow">
                    <img src={selected.photo2} alt={`${selected.name} 2`} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded-full text-maroon">Photo 2</div>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-pink-500 to-rose-700 text-white flex items-center justify-center text-3xl font-black shrink-0">
                {selected.photo
                  ? <img src={selected.photo} alt={selected.name} className="w-full h-full object-cover" />
                  : selected.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full text-white bg-gradient-to-r ${meta.color} mb-1`}>
                  {meta.icon} {meta.label}
                </span>
                <div className="text-xl font-black text-maroon">{selected.name}</div>
                <div className="text-sm text-gray-500">{selected.bio || 'No bio provided.'}</div>
              </div>
            </div>

            {/* Full details (admin sees phone + address) */}
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <Info icon={Cake} label="Age" value={selected.age?.toString() ?? '—'} />
              <Info icon={Droplets} label="Blood" value={selected.bloodGroup ?? '—'} />
              <Info icon={MapPin} label="City" value={selected.location ?? '—'} />
              <Info icon={Ruler} label="Height" value={selected.height ? `${selected.height} cm` : '—'} />
              <Info icon={Weight} label="Weight" value={selected.weight ? `${selected.weight} kg` : '—'} />
              <Info icon={Activity} label="BMI" value={selected.bmi?.toString() ?? '—'} />
              <Info icon={Briefcase} label="Occupation" value={selected.occupation ?? '—'} />
              <Info icon={Mail} label="Email" value={selected.email} />
              <Info icon={Phone} label="Phone" value={selected.phone ?? '—'} adminOnly />
            </div>
            {selected.address && <Info icon={Home} label="Home Address" value={selected.address} full adminOnly />}

            {/* Admin actions */}
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => navigate('/admin/users')}
                className="py-2.5 rounded-xl bg-white border border-pink-200 hover:border-pink-500 text-maroon font-semibold text-xs flex items-center justify-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5" /> Manage
              </button>
              <button onClick={() => navigate('/admin/lab-info')}
                className="py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5" /> Lab Info
              </button>
              <button onClick={() => {
                if (confirm(`Are you sure you want to delete ${selected.name}?`)) {
                  deleteUser(selected.id);
                  push({ type: 'success', message: 'User deleted.' });
                  setSelectedId(null);
                }
              }}
                className="py-2.5 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-semibold text-xs flex items-center justify-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>



            {selected.checklist && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <ClipboardList className="w-4 h-4 text-pink-600" />
                  <div className="font-bold text-maroon">Lab Screening Progress</div>
                </div>
                <Checklist checklist={selected.checklist} onToggle={() => {}} readOnly />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function PortalCard({ user, onView }: any) {
  const meta = user.category ? CATEGORY_META[user.category as PatientCategory] : null;
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      onClick={onView}
      className="bg-white rounded-2xl overflow-hidden border border-pink-100 card-shadow group cursor-pointer"
    >
      <div className="h-28 relative overflow-hidden">
        {user.photo ? (
          <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${meta?.color ?? 'from-pink-400 to-rose-500'}`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        {meta && (
          <div className={`absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full text-white bg-gradient-to-r ${meta.color} card-shadow`}>
            {meta.icon} {meta.short}
          </div>
        )}
      </div>
      <div className="px-5 pb-5 -mt-10 relative">
        <div className="w-20 h-20 rounded-2xl bg-white p-1 mb-3 card-shadow">
          {user.photo ? (
            <img src={user.photo} alt={user.name} className="w-full h-full rounded-xl object-cover" />
          ) : (
            <div className={`w-full h-full rounded-xl bg-gradient-to-br ${meta?.color ?? 'from-pink-500 to-rose-700'} text-white flex items-center justify-center text-2xl font-black`}>
              {user.name.charAt(0)}
            </div>
          )}
        </div>
        <div className="font-bold text-maroon text-lg leading-tight truncate">{user.name}</div>
        <div className="text-xs text-gray-500">{user.occupation ?? '—'}</div>

        <div className="mt-3 grid grid-cols-3 gap-1.5 text-xs">
          <InfoMini icon={Cake} label={`${user.age ?? '—'}y`} />
          <InfoMini icon={MapPin} label={user.location ?? '—'} />
          <InfoMini icon={Droplets} label={user.bloodGroup ?? '—'} />
        </div>

        {user.phone && (
          <div className="mt-2 flex items-center gap-1.5 text-[11px] bg-rose-50 border border-rose-100 rounded-lg px-2 py-1 text-rose-700">
            <Phone className="w-3 h-3" />
            <span className="truncate font-mono">{user.phone}</span>
          </div>
        )}

        <button className="mt-3 w-full py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-xs group-hover:shadow-lg transition">
          Full Admin View
        </button>
      </div>
    </motion.div>
  );
}

function InfoMini({ icon: Icon, label }: any) {
  return (
    <div className="bg-pink-50 rounded-lg px-1.5 py-1 flex items-center gap-1">
      <Icon className="w-3 h-3 text-pink-600 shrink-0" />
      <span className="truncate text-gray-700 text-[11px]">{label}</span>
    </div>
  );
}

function Info({ icon: Icon, label, value, adminOnly, full }: any) {
  return (
    <div className={`${full ? 'col-span-full' : ''} ${adminOnly ? 'bg-rose-50 border border-rose-200' : 'bg-pink-50'} rounded-xl p-3`}>
      <div className="text-[11px] uppercase font-semibold text-gray-500 flex items-center gap-1">
        <Icon className="w-3 h-3" /> {label}
        {adminOnly && <span className="ml-auto text-[9px] text-rose-600 font-bold">ADMIN</span>}
      </div>
      <div className="text-sm text-maroon font-semibold break-words">{value}</div>
    </div>
  );
}
