import { useMemo, useState } from 'react';
import { useStore, type PatientCategory, CATEGORY_META } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Search as SearchIcon, MapPin, Droplets, Cake,
  Ruler, Weight, Activity, Phone, Users, TrendingUp, Clock, Calendar,
  ArrowUpDown, ArrowUp, ArrowDown,
} from 'lucide-react';
import Modal from '../components/Modal';
import Checklist from '../components/Checklist';

type TimeRange = 'all' | 'today' | 'week' | 'month' | 'year';
type SortOrder = 'newest' | 'oldest';

type CategoryTab = 'all' | PatientCategory;

export default function AdminChoices() {
  const users = useStore(s => s.users);
  const [tab, setTab] = useState<CategoryTab>('all');
  const [query, setQuery] = useState('');
  const [viewId, setViewId] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const patients = useMemo(() => users.filter(u => u.role === 'man' || u.role === 'woman'), [users]);

  // Time cutoffs
  const rangeCutoffs = useMemo(() => {
    const now = Date.now();
    return {
      today: now - 1000 * 60 * 60 * 24,
      week: now - 1000 * 60 * 60 * 24 * 7,
      month: now - 1000 * 60 * 60 * 24 * 30,
      year: now - 1000 * 60 * 60 * 24 * 365,
    };
  }, []);

  const inTimeRange = (chosenAt?: string): boolean => {
    if (timeRange === 'all' || !chosenAt) return timeRange === 'all';
    const t = new Date(chosenAt).getTime();
    if (isNaN(t)) return false;
    return t >= (rangeCutoffs as any)[timeRange];
  };

  // People who have BEEN chosen (they are the target of someone's chosenId)
  // + apply time-range filter to the choosers (chosenBy)
  const chosenPeople = useMemo(() => {
    return patients
      .map(target => {
        const chosenBy = patients.filter(u =>
          u.chosenId === target.id && (timeRange === 'all' || inTimeRange(u.chosenAt))
        );
        // Latest chosenAt among this target's choosers (for sorting)
        const latestChoiceAt = chosenBy.reduce<number>((max, cb) => {
          const t = cb.chosenAt ? new Date(cb.chosenAt).getTime() : 0;
          return t > max ? t : max;
        }, 0);
        return { user: target, chosenBy, latestChoiceAt };
      })
      .filter(x => x.chosenBy.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patients, timeRange]);

  // Filtered list based on tab + query, sorted by time
  const visible = useMemo(() =>
    chosenPeople
      .filter(({ user }) => tab === 'all' || user.category === tab)
      .filter(({ user, chosenBy }) => {
        if (!query) return true;
        const q = query.toLowerCase();
        return user.name.toLowerCase().includes(q) ||
               chosenBy.some(cb => cb.name.toLowerCase().includes(q));
      })
      .sort((a, b) => {
        return sortOrder === 'newest'
          ? b.latestChoiceAt - a.latestChoiceAt
          : a.latestChoiceAt - b.latestChoiceAt;
      }),
    [chosenPeople, tab, query, sortOrder]);

  // Category counts
  const counts = {
    all: chosenPeople.length,
    'egg-donor': chosenPeople.filter(x => x.user.category === 'egg-donor').length,
    'sperm-donor': chosenPeople.filter(x => x.user.category === 'sperm-donor').length,
    'surrogate': chosenPeople.filter(x => x.user.category === 'surrogate').length,
    'patient': chosenPeople.filter(x => x.user.category === 'patient').length,
  };

  // Mutual matches
  const mutual = useMemo(() => {
    const seen = new Set<string>();
    const pairs: Array<{ a: typeof patients[number]; b: typeof patients[number] }> = [];
    patients.forEach(p => {
      if (!p.chosenId) return;
      const partner = patients.find(x => x.id === p.chosenId);
      if (!partner || !partner.chosenId) return;
      if (partner.chosenId === p.id) {
        const key = [p.id, partner.id].sort().join('|');
        if (seen.has(key)) return;
        seen.add(key);
        pairs.push({ a: p, b: partner });
      }
    });
    return pairs;
  }, [patients]);

  // People who made choices
  const chosersCount = patients.filter(u => u.chosenId).length;

  const selected = users.find(u => u.id === viewId);
  const selectedChosenBy = selected ? patients.filter(u => u.chosenId === selected.id) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-maroon">Chosen Donors & Surrogates</h1>
            <div className="text-sm text-gray-500">See who has been chosen — egg donors, sperm donors, surrogates, and patients.</div>
          </div>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatBox label="Total Chosen" value={chosenPeople.length} icon={Heart} color="from-pink-500 to-rose-600" />
        <StatBox label="Chosen Egg Donors" value={counts['egg-donor']} icon={() => <span>🥚</span>} color="from-pink-500 to-fuchsia-600" />
        <StatBox label="Chosen Sperm Donors" value={counts['sperm-donor']} icon={() => <span>💧</span>} color="from-sky-500 to-indigo-600" />
        <StatBox label="Chosen Surrogates" value={counts['surrogate']} icon={() => <span>🤱</span>} color="from-emerald-500 to-teal-600" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatBox label="People who chose" value={chosersCount} icon={Users} color="from-fuchsia-500 to-purple-600" />
        <StatBox label="Mutual Matches" value={mutual.length} icon={Heart} color="from-emerald-500 to-emerald-600" />
        <StatBox label="Total Patients" value={patients.length} icon={Users} color="from-rose-500 to-pink-600" />
        <StatBox label="Choice Rate" value={patients.length ? `${Math.round((chosersCount / patients.length) * 100)}%` : '0%'} icon={TrendingUp} color="from-amber-500 to-orange-500" />
      </div>

      {/* Mutual matches */}
      {mutual.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-5 h-5 text-emerald-600 fill-current" />
            <h2 className="text-xl font-bold text-emerald-800">Mutual Matches</h2>
            <span className="text-xs text-gray-500">(both chose each other)</span>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {mutual.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-gradient-to-r from-emerald-50 via-white to-pink-50 border-2 border-emerald-300 rounded-2xl p-4 card-shadow"
              >
                <div className="flex items-center gap-3">
                  <Avatar u={m.a} onClick={() => setViewId(m.a.id)} />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-maroon truncate">{m.a.name}</div>
                    <CategoryBadge category={m.a.category} />
                  </div>
                  <div className="flex flex-col items-center">
                    <Heart className="w-5 h-5 text-emerald-600 fill-current animate-pulse" />
                    <div className="text-[10px] uppercase font-bold text-emerald-700">Match</div>
                  </div>
                  <div className="flex-1 min-w-0 text-right">
                    <div className="font-bold text-maroon truncate">{m.b.name}</div>
                    <div className="flex justify-end"><CategoryBadge category={m.b.category} /></div>
                  </div>
                  <Avatar u={m.b} onClick={() => setViewId(m.b.id)} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        <TabButton active={tab === 'all'} onClick={() => setTab('all')} label="All" count={counts.all} color="from-pink-500 to-rose-600" icon="✨" />
        <TabButton active={tab === 'egg-donor'} onClick={() => setTab('egg-donor')} label="Egg Donors" count={counts['egg-donor']} color={CATEGORY_META['egg-donor'].color} icon="🥚" />
        <TabButton active={tab === 'sperm-donor'} onClick={() => setTab('sperm-donor')} label="Sperm Donors" count={counts['sperm-donor']} color={CATEGORY_META['sperm-donor'].color} icon="💧" />
        <TabButton active={tab === 'surrogate'} onClick={() => setTab('surrogate')} label="Surrogates" count={counts['surrogate']} color={CATEGORY_META['surrogate'].color} icon="🤱" />
        {counts['patient'] > 0 && (
          <TabButton active={tab === 'patient'} onClick={() => setTab('patient')} label="Patients" count={counts['patient']} color={CATEGORY_META['patient'].color} icon="👤" />
        )}
      </div>

      {/* Time range + sort controls */}
      <div className="bg-white rounded-2xl border border-pink-100 card-shadow p-3 flex flex-col md:flex-row md:items-center gap-3">
        {/* Time range pills */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-maroon uppercase tracking-wide shrink-0">
            <Calendar className="w-3.5 h-3.5 text-pink-600" /> Range:
          </div>
          <div className="flex gap-1 overflow-x-auto no-scrollbar flex-1">
            {(['all', 'today', 'week', 'month', 'year'] as TimeRange[]).map(r => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                  timeRange === r
                    ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/30'
                    : 'bg-pink-50 text-gray-700 hover:bg-pink-100'
                }`}
              >
                {r === 'all' ? 'All time'
                  : r === 'today' ? 'Today'
                  : r === 'week' ? 'This week'
                  : r === 'month' ? 'This month'
                  : 'This year'}
              </button>
            ))}
          </div>
        </div>

        {/* Sort direction */}
        <div className="flex items-center gap-2 shrink-0 md:border-l md:border-pink-100 md:pl-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-maroon uppercase tracking-wide">
            <ArrowUpDown className="w-3.5 h-3.5 text-pink-600" /> Sort:
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setSortOrder('newest')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                sortOrder === 'newest'
                  ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/30'
                  : 'bg-pink-50 text-gray-700 hover:bg-pink-100'
              }`}
            >
              <ArrowDown className="w-3 h-3" /> Newest
            </button>
            <button
              onClick={() => setSortOrder('oldest')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                sortOrder === 'oldest'
                  ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/30'
                  : 'bg-pink-50 text-gray-700 hover:bg-pink-100'
              }`}
            >
              <ArrowUp className="w-3 h-3" /> Oldest
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <SearchIcon className="w-5 h-5 text-pink-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search chosen person or the person who chose…"
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-pink-200 focus:border-pink-500 outline-none" />
      </div>

      {/* Chosen people grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {visible.map((c, i) => {
            const meta = c.user.category ? CATEGORY_META[c.user.category] : null;
            return (
              <motion.div
                key={c.user.id} layout
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -4 }}
                onClick={() => setViewId(c.user.id)}
                className="bg-white rounded-2xl border border-pink-100 card-shadow overflow-hidden cursor-pointer group"
              >
                {/* Header with photo */}
                <div className="relative h-24 overflow-hidden">
                  {c.user.photo ? (
                    <img src={c.user.photo} alt={c.user.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${meta?.color ?? 'from-pink-400 to-rose-500'}`} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  {meta && (
                    <div className={`absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full text-white bg-gradient-to-r ${meta.color}`}>
                      {meta.icon} {meta.short}
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-emerald-500 text-white text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded-full shadow">
                    <Heart className="w-3 h-3 fill-current" /> Chosen {c.chosenBy.length}×
                  </div>
                </div>

                <div className="px-4 pb-4 -mt-8 relative">
                  <div className="w-16 h-16 rounded-2xl bg-white p-1 mb-2 card-shadow">
                    {c.user.photo ? (
                      <img src={c.user.photo} alt={c.user.name} className="w-full h-full rounded-xl object-cover" />
                    ) : (
                      <div className={`w-full h-full rounded-xl bg-gradient-to-br ${meta?.color ?? 'from-pink-500 to-rose-700'} text-white flex items-center justify-center text-xl font-black`}>
                        {c.user.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="font-bold text-maroon truncate">{c.user.name}</div>
                  <div className="text-[11px] text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {c.user.location ?? '—'} · {c.user.age ?? '—'}y
                  </div>

                  {/* Latest choice timestamp */}
                  {c.latestChoiceAt > 0 && (
                    <div className="mt-2 inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                      <Clock className="w-3 h-3" /> {timeAgo(c.latestChoiceAt)}
                    </div>
                  )}

                  {/* Chosen by list */}
                  <div className="mt-3">
                    <div className="text-[10px] uppercase font-bold text-emerald-700 tracking-wide flex items-center gap-1 mb-1.5">
                      <Heart className="w-3 h-3 fill-current" /> Chosen by
                    </div>
                    <div className="space-y-1">
                      {[...c.chosenBy]
                        .sort((a, b) => {
                          const ta = a.chosenAt ? new Date(a.chosenAt).getTime() : 0;
                          const tb = b.chosenAt ? new Date(b.chosenAt).getTime() : 0;
                          return sortOrder === 'newest' ? tb - ta : ta - tb;
                        })
                        .slice(0, 3).map(cb => (
                          <div key={cb.id} className="flex items-center gap-2 bg-emerald-50 rounded-lg px-2 py-1.5">
                            <div className="w-6 h-6 rounded-full overflow-hidden shrink-0">
                              {cb.photo ? (
                                <img src={cb.photo} alt={cb.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className={`w-full h-full text-white text-[10px] font-bold flex items-center justify-center ${cb.role === 'man' ? 'bg-blue-500' : 'bg-pink-500'}`}>
                                  {cb.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-semibold text-maroon truncate">{cb.name}</div>
                              {cb.chosenAt && (
                                <div className="text-[9px] text-gray-500 truncate">{timeAgo(new Date(cb.chosenAt).getTime())}</div>
                              )}
                            </div>
                            <span className="text-[9px] text-gray-500 capitalize">{cb.role}</span>
                          </div>
                        ))}
                      {c.chosenBy.length > 3 && (
                        <div className="text-[10px] text-emerald-700 font-semibold text-center pt-1">
                          + {c.chosenBy.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {visible.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <Heart className="w-12 h-12 mx-auto text-pink-300 mb-3" />
          <div className="text-lg font-semibold text-maroon mb-1">No chosen {tab === 'all' ? 'donors or surrogates' : tab.replace('-', ' ') + 's'} yet</div>
          <div className="text-sm">Choices made by patients will appear here.</div>
        </div>
      )}

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setViewId(null)} title="Chosen Profile" size="lg">
        {selected && (() => {
          const meta = selected.category ? CATEGORY_META[selected.category] : null;
          return (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-pink-500 to-rose-700 text-white flex items-center justify-center text-3xl font-black shrink-0">
                  {selected.photo
                    ? <img src={selected.photo} alt={selected.name} className="w-full h-full object-cover" />
                    : selected.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  {meta && (
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full text-white bg-gradient-to-r ${meta.color} mb-1`}>
                      {meta.icon} {meta.label}
                    </span>
                  )}
                  <div className="text-xl font-black text-maroon">{selected.name}</div>
                  <div className="text-sm text-gray-500">{selected.bio || 'No bio provided.'}</div>
                </div>
              </div>

              {/* Chosen by section */}
              <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-4 h-4 text-emerald-600 fill-current" />
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                    Chosen by {selectedChosenBy.length} {selectedChosenBy.length === 1 ? 'person' : 'people'}
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {[...selectedChosenBy].sort((a, b) => {
                    const ta = a.chosenAt ? new Date(a.chosenAt).getTime() : 0;
                    const tb = b.chosenAt ? new Date(b.chosenAt).getTime() : 0;
                    return tb - ta;
                  }).map(cb => (
                    <div key={cb.id} className="flex items-center gap-2 bg-white rounded-lg p-2 border border-emerald-100">
                      <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0">
                        {cb.photo ? (
                          <img src={cb.photo} alt={cb.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className={`w-full h-full text-white font-bold flex items-center justify-center ${cb.role === 'man' ? 'bg-blue-500' : 'bg-pink-500'}`}>
                            {cb.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-maroon truncate">{cb.name}</div>
                        <div className="text-[10px] text-gray-500 capitalize truncate">
                          {cb.role} · {cb.location ?? '—'}
                        </div>
                        {cb.chosenAt && (
                          <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            {timeAgo(new Date(cb.chosenAt).getTime())}
                            <span className="text-gray-400">· {new Date(cb.chosenAt).toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Details */}
              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                <Info icon={Cake} label="Age" value={selected.age?.toString() ?? '—'} />
                <Info icon={Droplets} label="Blood" value={selected.bloodGroup ?? '—'} />
                <Info icon={MapPin} label="Location" value={selected.location ?? '—'} />
                <Info icon={Ruler} label="Height" value={selected.height ? `${selected.height} cm` : '—'} />
                <Info icon={Weight} label="Weight" value={selected.weight ? `${selected.weight} kg` : '—'} />
                <Info icon={Activity} label="BMI" value={selected.bmi?.toString() ?? '—'} />
                <Info icon={Phone} label="Phone (admin)" value={selected.phone ?? '—'} adminOnly />
              </div>

              {selected.checklist && (
                <div>
                  <div className="text-xs font-bold text-maroon uppercase tracking-wide mb-2">Lab Screening Progress</div>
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

function Avatar({ u, onClick }: any) {
  return (
    <div
      onClick={onClick}
      className={`w-11 h-11 rounded-xl overflow-hidden shrink-0 flex items-center justify-center font-bold text-white cursor-pointer hover:ring-2 hover:ring-emerald-400 ${
        u.role === 'man' ? 'bg-blue-500' : 'bg-pink-500'
      }`}
    >
      {u.photo ? <img src={u.photo} alt={u.name} className="w-full h-full object-cover" /> : u.name.charAt(0)}
    </div>
  );
}

function CategoryBadge({ category }: { category?: PatientCategory }) {
  if (!category) return null;
  const m = CATEGORY_META[category];
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full text-white bg-gradient-to-r ${m.color}`}>
      {m.icon} {m.short}
    </span>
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

function StatBox({ label, value, icon: Icon, color }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-4 border border-pink-100 card-shadow relative overflow-hidden">
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${color} opacity-10`} />
      <div className="flex items-start justify-between relative">
        <div>
          <div className="text-[10px] uppercase tracking-wide text-gray-500 font-bold">{label}</div>
          <div className="text-2xl font-black text-maroon">{value}</div>
        </div>
        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} text-white flex items-center justify-center text-lg`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
    </motion.div>
  );
}

function Info({ label, value, icon: Icon, adminOnly }: any) {
  return (
    <div className={`${adminOnly ? 'bg-rose-50 border border-rose-200' : 'bg-pink-50'} rounded-xl p-3`}>
      <div className="text-[11px] uppercase font-semibold text-gray-500 flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />} {label}
        {adminOnly && <span className="ml-auto text-[9px] text-rose-600 font-bold">ADMIN</span>}
      </div>
      <div className="text-sm text-maroon font-semibold break-words">{value}</div>
    </div>
  );
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 0) return 'in the future';
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  const y = Math.floor(d / 365);
  return `${y}y ago`;
}
