import { useMemo, useState, useEffect } from 'react';
import { useStore, type PatientCategory, CATEGORY_META } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, MapPin, Droplets, Cake, Ruler, Weight, Activity, ClipboardList, Heart, ArrowRight } from 'lucide-react';
import Modal from '../components/Modal';
import Checklist from '../components/Checklist';
import { useSearchParams } from 'react-router-dom';

type Tab = 'all' | PatientCategory;

export default function VisitorDashboard() {
  const users = useStore(s => s.users);
  const [searchParams] = useSearchParams();
  const urlCat = searchParams.get('cat') as PatientCategory | null;

  const currentUser = useStore(s => s.currentUser());
  const activeCategory = (currentUser?.role === 'visitor' && currentUser.category) ? currentUser.category : urlCat;

  const [tab, setTab] = useState<Tab>(activeCategory || 'all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (activeCategory) setTab(activeCategory);
  }, [activeCategory]);

  const donors = useMemo(() => {
    const base = users.filter(u =>
      (u.category === 'egg-donor' || u.category === 'sperm-donor' || u.category === 'surrogate')
    );

    // If we have an active category (from login or URL), strictly only show that
    if (activeCategory) {
      return base.filter(u => u.category === activeCategory);
    }
    return base;
  }, [users, activeCategory]);

  const filtered = useMemo(() => {
    return donors.filter(u => {
      // If restricted by category, donors list is already filtered. Just do text search.
      if (activeCategory) {
        return !query || `${u.name} ${u.location ?? ''} ${u.occupation ?? ''}`.toLowerCase().includes(query.toLowerCase());
      }
      // Otherwise allow tab switching
      if (tab !== 'all' && u.category !== tab) return false;
      if (query && !`${u.name} ${u.location ?? ''} ${u.occupation ?? ''}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [donors, tab, query, activeCategory]);

  const counts = {
    all: donors.length,
    'egg-donor': donors.filter(u => u.category === 'egg-donor').length,
    'sperm-donor': donors.filter(u => u.category === 'sperm-donor').length,
    'surrogate': donors.filter(u => u.category === 'surrogate').length,
  };

  const selected = users.find(u => u.id === selectedId);
  const pageTitle = activeCategory ? (CATEGORY_META[activeCategory]?.label + ' Directory') : 'NovaKin Directory';

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs text-pink-600 font-semibold uppercase tracking-widest">
          <Heart className="w-3.5 h-3.5 fill-current" /> {pageTitle}
        </div>
        <div className="text-sm text-gray-600 mt-2">
          Browse fully-screened {activeCategory ? activeCategory.replace('-', ' ') + 's' : 'donors and surrogates'}. Contact details are private —
          the clinic will facilitate all introductions.
        </div>
      </div>

      {/* Tabs - Only show if NO restricted category is active */}
      {!activeCategory && (
        <div className="flex flex-wrap gap-2">
          <TabButton active={tab === 'all'} onClick={() => setTab('all')} label="All" count={counts.all} color="from-pink-500 to-rose-600" icon="✨" />
          <TabButton active={tab === 'egg-donor'} onClick={() => setTab('egg-donor')} label="Egg Donors" count={counts['egg-donor']} color={CATEGORY_META['egg-donor'].color} icon="🥚" />
          <TabButton active={tab === 'sperm-donor'} onClick={() => setTab('sperm-donor')} label="Sperm Donors" count={counts['sperm-donor']} color={CATEGORY_META['sperm-donor'].color} icon="💧" />
          <TabButton active={tab === 'surrogate'} onClick={() => setTab('surrogate')} label="Surrogates" count={counts['surrogate']} color={CATEGORY_META['surrogate'].color} icon="🤱" />
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <SearchIcon className="w-5 h-5 text-pink-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search by name, location, occupation…"
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-pink-200 focus:border-pink-500 outline-none" />
      </div>

      <div className="text-sm text-gray-500">
        <span className="font-semibold text-maroon">{filtered.length}</span> {filtered.length === 1 ? 'profile' : 'profiles'}
      </div>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        <AnimatePresence mode="popLayout">
          {filtered.map((u, i) => (
            <motion.div
              key={u.id} layout
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.03 }}
            >
              <DonorCard user={u} onView={() => setSelectedId(u.id)} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <div className="text-lg font-semibold text-maroon mb-1">No profiles found</div>
          <div className="text-sm">Try a different search or category.</div>
        </div>
      )}

      {/* Profile Modal */}
      <Modal open={!!selected} onClose={() => setSelectedId(null)} size="lg">
        {selected && (() => {
          const meta = selected.category ? CATEGORY_META[selected.category] : null;
          const hasBoth = selected.photo && selected.photo2;
          return (
            <div className="space-y-5">
              {/* Photo gallery (up to 2) */}
              {(selected.photo || selected.photo2) ? (
                <div className={`grid ${hasBoth ? 'grid-cols-2' : 'grid-cols-1'} gap-3`}>
                  {selected.photo && (
                    <div className="relative rounded-2xl overflow-hidden aspect-[4/3] card-shadow">
                      <img src={selected.photo} alt={`${selected.name} 1`} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 bg-white/90 backdrop-blur text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded-full text-maroon">
                        Photo 1
                      </div>
                    </div>
                  )}
                  {selected.photo2 && (
                    <div className="relative rounded-2xl overflow-hidden aspect-[4/3] card-shadow">
                      <img src={selected.photo2} alt={`${selected.name} 2`} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 bg-white/90 backdrop-blur text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded-full text-maroon">
                        Photo 2
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-pink-500 to-rose-700 text-white flex items-center justify-center text-3xl font-black shrink-0">
                  {selected.photo
                    ? <img src={selected.photo} alt={selected.name} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                    : selected.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  {meta && (
                    <div className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full text-white bg-gradient-to-r ${meta.color} mb-1`}>
                      {meta.icon} {meta.label}
                    </div>
                  )}
                  <div className="text-xl font-black text-maroon">{selected.name}</div>
                  <div className="text-sm text-gray-500 mt-1">{selected.bio || 'No bio provided.'}</div>
                </div>
              </div>

              {/* Both pictures for visitor */}
              {selected.photo && selected.photo2 && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl overflow-hidden aspect-square border border-pink-100 shadow-sm">
                    <img src={selected.photo} alt={`${selected.name} - 1`} className="w-full h-full object-cover" />
                  </div>
                  <div className="rounded-xl overflow-hidden aspect-square border border-pink-100 shadow-sm">
                    <img src={selected.photo2} alt={`${selected.name} - 2`} className="w-full h-full object-cover" />
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                <Info icon={Cake} label="Age" value={selected.age?.toString() ?? '—'} />
                <Info icon={Droplets} label="Blood" value={selected.bloodGroup ?? '—'} />
                <Info icon={MapPin} label="Location" value={selected.location ?? '—'} />
                <Info icon={Ruler} label="Height" value={selected.height ? `${selected.height} cm` : '—'} />
                <Info icon={Weight} label="Weight" value={selected.weight ? `${selected.weight} kg` : '—'} />
                <Info icon={Activity} label="BMI" value={selected.bmi?.toString() ?? '—'} />
              </div>



              {selected.checklist && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-pink-600" />
                      <div className="font-bold text-maroon">Lab Screening Progress</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full text-gray-600 bg-gray-100 border border-gray-200">
                      🔒 View only
                    </span>
                  </div>
                  <Checklist checklist={selected.checklist} onToggle={() => {}} readOnly />
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

function TabButton({ active, onClick, label, count, color, icon }: any) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
        active
          ? `bg-gradient-to-r ${color} text-white card-shadow`
          : 'bg-white text-gray-700 border border-pink-100 hover:border-pink-300'
      }`}
    >
      <span>{icon}</span>
      {label}
      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20' : 'bg-pink-100 text-pink-700'}`}>
        {count}
      </span>
    </button>
  );
}

function DonorCard({ user, onView }: any) {
  const meta = user.category ? CATEGORY_META[user.category as PatientCategory] : null;
  const hasSecondPhoto = !!user.photo2;
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      onClick={onView}
      className="bg-white rounded-2xl overflow-hidden border border-pink-100 card-shadow group cursor-pointer"
    >
      <div className="h-32 relative overflow-hidden">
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
        {hasSecondPhoto && (
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur text-[10px] font-bold text-maroon px-2 py-1 rounded-full flex items-center gap-1 shadow">
            📷 2
          </div>
        )}
      </div>
      <div className="px-5 pb-5 -mt-10 relative">
        {/* Two-photo avatar stack or single avatar */}
        {hasSecondPhoto ? (
          <div className="flex mb-3">
            <div className="w-16 h-16 rounded-2xl bg-white p-1 card-shadow shrink-0">
              <img src={user.photo} alt={user.name} className="w-full h-full rounded-xl object-cover" />
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white p-1 card-shadow -ml-4 border-2 border-white">
              <img src={user.photo2} alt={`${user.name} 2`} className="w-full h-full rounded-xl object-cover" />
            </div>
          </div>
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-white p-1 mb-3 card-shadow">
            {user.photo ? (
              <img src={user.photo} alt={user.name} className="w-full h-full rounded-xl object-cover" />
            ) : (
              <div className={`w-full h-full rounded-xl bg-gradient-to-br ${meta?.color ?? 'from-pink-500 to-rose-700'} text-white flex items-center justify-center text-2xl font-black`}>
                {user.name.charAt(0)}
              </div>
            )}
          </div>
        )}
        <div className="font-bold text-maroon text-lg leading-tight truncate">{user.name}</div>
        <div className="text-xs text-gray-500">{user.occupation ?? '—'}</div>

        <div className="mt-3 grid grid-cols-3 gap-1.5 text-xs">
          <InfoMini icon={Cake} label={`${user.age ?? '—'}y`} />
          <InfoMini icon={MapPin} label={user.location ?? '—'} />
          <InfoMini icon={Droplets} label={user.bloodGroup ?? '—'} />
        </div>

        {(user.height || user.weight || user.bmi) && (
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 text-xs">
            <InfoMini icon={Ruler} label={user.height ? `${user.height}cm` : '—'} />
            <InfoMini icon={Weight} label={user.weight ? `${user.weight}kg` : '—'} />
            <InfoMini icon={Activity} label={user.bmi ? `${user.bmi}` : '—'} />
          </div>
        )}

        <button className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-sm group-hover:shadow-lg transition flex items-center justify-center gap-1.5">
          View Profile <ArrowRight className="w-4 h-4" />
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

function Info({ icon: Icon, label, value }: any) {
  return (
    <div className="bg-pink-50 rounded-xl p-3">
      <div className="text-[11px] uppercase font-semibold text-gray-500 flex items-center gap-1">
        <Icon className="w-3 h-3" /> {label}
      </div>
      <div className="text-sm text-maroon font-semibold truncate">{value}</div>
    </div>
  );
}
