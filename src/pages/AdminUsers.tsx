import { useMemo, useState, useEffect, useRef } from 'react';
import { useStore, type User, CATEGORY_META } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Edit3, Trash2, Eye, Download, UserRound, Users as UsersIcon, UserPlus, HeartOff,
  Phone, MapPin, Home, Ruler, Weight, Activity, FlaskConical, Lock, Key,
} from 'lucide-react';
import Modal from '../components/Modal';
import Checklist from '../components/Checklist';
import { Link, useSearchParams } from 'react-router-dom';

export default function AdminUsers() {
  const users = useStore(s => s.users);
  const update = useStore(s => s.updateUser);
  const del = useStore(s => s.deleteUser);
  const push = useStore(s => s.pushToast);
  const toggle = useStore(s => s.toggleChecklistItem);
  const [params, setParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'man' | 'woman'>('all');
  const [catFilter, setCatFilter] = useState<'all' | 'egg-donor' | 'sperm-donor' | 'surrogate' | 'patient'>('all');
  const [view, setView] = useState<User | null>(null);
  const [edit, setEdit] = useState<User | null>(null);
  const [labEditId, setLabEditId] = useState<string | null>(null);

  // Sync ?role= param
  useEffect(() => {
    const r = params.get('role');
    if (r === 'man' || r === 'woman' || r === 'all') setRoleFilter(r);
  }, [params]);

  useEffect(() => {
    if (view) {
      const fresh = users.find(u => u.id === view.id);
      if (fresh) setView(fresh);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users]);

  const list = useMemo(() => users.filter(u => {
    if (u.role === 'admin' || u.role === 'visitor') return false;
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (catFilter !== 'all' && u.category !== catFilter) return false;
    if (query && !`${u.name} ${u.email} ${u.location ?? ''}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [users, query, roleFilter, catFilter]);

  const getChosen = (u: User) => u.chosenId ? users.find(x => x.id === u.chosenId) : null;

  const exportCsv = () => {
    const rows = [['Name', 'Email', 'Role', 'Category', 'Age', 'Blood', 'Height', 'Weight', 'BMI', 'Location', 'Address', 'Phone', 'Availability', 'Chosen Partner', 'Created']];
    list.forEach(u => {
      const chosen = getChosen(u);
      rows.push([
        u.name, u.email, u.role, u.category ?? '', `${u.age ?? ''}`, u.bloodGroup ?? '',
        `${u.height ?? ''}`, `${u.weight ?? ''}`, `${u.bmi ?? ''}`,
        u.location ?? '', u.address ?? '', u.phone ?? '',
        u.availability ?? '', chosen?.name ?? '', u.createdAt,
      ]);
    });
    const csv = rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'novakin-patients.csv'; a.click();
    URL.revokeObjectURL(url);
    push({ type: 'success', message: 'Exported to CSV.' });
  };

  const doDelete = (u: User) => {
    if (!confirm(`Delete ${u.name}?`)) return;
    del(u.id);
    push({ type: 'success', message: 'Patient deleted.' });
  };

  const saveEdit = () => {
    if (!edit) return;
    // Recompute BMI
    const bmi = edit.height && edit.weight
      ? Math.round((edit.weight / ((edit.height / 100) ** 2)) * 10) / 10
      : undefined;
    update(edit.id, { ...edit, bmi });
    push({ type: 'success', message: 'Patient updated.' });
    setEdit(null);
  };

  const [pwEditId, setPwEditId] = useState<string | null>(null);
  const [newPw, setNewPw] = useState('');
  const pwEditUser = users.find(u => u.id === pwEditId);

  const savePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwEditId || !newPw) return;
    update(pwEditId, { password: newPw });
    push({ type: 'success', message: 'Password updated successfully.' });
    setPwEditId(null);
    setNewPw('');
  };

  const labEditUser = users.find(u => u.id === labEditId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-maroon">All Patients</h1>
          <div className="text-sm text-gray-500">Manage donors, surrogates and patients — including their lab info.</div>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-pink-200 hover:border-pink-500 text-maroon font-semibold text-sm">
            <Download className="w-4 h-4" /> Export
          </button>
          <Link to="/admin/add-patient"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-sm">
            <UserPlus className="w-4 h-4" /> Add Patient
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-pink-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search by name, email, location…"
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-pink-200 focus:border-pink-500 outline-none" />
        </div>
        <div className="flex bg-white rounded-xl border border-pink-200 p-1">
          {(['all', 'man', 'woman'] as const).map(k => (
            <button key={k} onClick={() => { setRoleFilter(k); setParams(k === 'all' ? {} : { role: k }); }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize flex items-center gap-1.5 ${
                roleFilter === k ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white' : 'text-gray-600'
              }`}>
              {k === 'man' && <UserRound className="w-4 h-4" />}
              {k === 'woman' && <UsersIcon className="w-4 h-4" />}
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        <CatChip label="All" active={catFilter === 'all'} onClick={() => setCatFilter('all')} color="from-gray-500 to-gray-600" />
        {(['egg-donor', 'sperm-donor', 'surrogate', 'patient'] as const).map(c => {
          const m = CATEGORY_META[c];
          return (
            <CatChip key={c} label={`${m.icon} ${m.label}`} active={catFilter === c} onClick={() => setCatFilter(c)} color={m.color} />
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-pink-100 card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-pink-50 text-maroon">
              <tr>
                <th className="text-left px-5 py-3 font-semibold">Patient</th>
                <th className="text-left px-5 py-3 font-semibold hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Age</th>
                <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Phone</th>
                <th className="text-left px-5 py-3 font-semibold hidden xl:table-cell">Height/Weight</th>
                <th className="text-left px-5 py-3 font-semibold hidden md:table-cell">Chosen</th>
                <th className="text-right px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {list.map((u, i) => {
                  const chosen = getChosen(u);
                  const meta = u.category ? CATEGORY_META[u.category] : null;
                  return (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-t border-pink-50 hover:bg-pink-50/50"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                            {u.photo ? (
                              <img src={u.photo} alt={u.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className={`w-full h-full text-white flex items-center justify-center font-bold ${
                                u.role === 'man' ? 'bg-blue-500' : 'bg-pink-500'
                              }`}>{u.name.charAt(0)}</div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-maroon">{u.name}</div>
                            <div className="text-xs text-gray-500">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 hidden md:table-cell">
                        {meta ? (
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full text-white bg-gradient-to-r ${meta.color}`}>
                            {meta.icon} {meta.short}
                          </span>
                        ) : <span className="text-gray-400 text-xs">—</span>}
                      </td>
                      <td className="px-5 py-3 hidden lg:table-cell">{u.age ?? '—'}</td>
                      <td className="px-5 py-3 hidden lg:table-cell text-xs">
                        {u.phone ? (
                          <span className="inline-flex items-center gap-1 font-mono text-maroon"><Phone className="w-3 h-3" /> {u.phone}</span>
                        ) : <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-5 py-3 hidden xl:table-cell text-xs">
                        {u.height ? `${u.height}cm` : '—'} / {u.weight ? `${u.weight}kg` : '—'}
                        {u.bmi && <span className="text-gray-500 ml-1">(BMI {u.bmi})</span>}
                      </td>
                      <td className="px-5 py-3 hidden md:table-cell">
                        {chosen ? (
                          <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full">
                            <div className="w-5 h-5 rounded-full overflow-hidden">
                              {chosen.photo ? (
                                <img src={chosen.photo} alt={chosen.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold">
                                  {chosen.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            <span className="text-[11px] font-semibold">{chosen.name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 inline-flex items-center gap-1"><HeartOff className="w-3 h-3" /> —</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <button onClick={() => setView(u)} className="p-2 rounded-lg hover:bg-pink-100 text-pink-600" title="View"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => setLabEditId(u.id)} className="p-2 rounded-lg hover:bg-pink-100 text-pink-600" title="Edit Lab Info"><FlaskConical className="w-4 h-4" /></button>
                          <button onClick={() => { setPwEditId(u.id); setNewPw(''); }} className="p-2 rounded-lg hover:bg-pink-100 text-pink-600" title="Change Password"><Lock className="w-4 h-4" /></button>
                          <button onClick={() => setEdit({ ...u })} className="p-2 rounded-lg hover:bg-pink-100 text-pink-600" title="Edit"><Edit3 className="w-4 h-4" /></button>
                          <button onClick={() => doDelete(u)} className="p-2 rounded-lg hover:bg-rose-100 text-rose-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {list.length === 0 && (
                <tr><td colSpan={7} className="text-center py-10 text-gray-500">No patients found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View modal */}
      <Modal open={!!view} onClose={() => setView(null)} title="Patient Details" size="lg">
        {view && (() => {
          const hasBoth = view.photo && view.photo2;
          return (
          <div className="space-y-4">
            {/* Both photos gallery */}
            {(view.photo || view.photo2) && (
              <div className={`grid ${hasBoth ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
                {view.photo && (
                  <div className="relative rounded-xl overflow-hidden aspect-[4/3] card-shadow">
                    <img src={view.photo} alt={`${view.name} 1`} className="w-full h-full object-cover" />
                    <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur text-[9px] uppercase tracking-wide font-bold px-1.5 py-0.5 rounded-full text-maroon">Photo 1</div>
                  </div>
                )}
                {view.photo2 && (
                  <div className="relative rounded-xl overflow-hidden aspect-[4/3] card-shadow">
                    <img src={view.photo2} alt={`${view.name} 2`} className="w-full h-full object-cover" />
                    <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur text-[9px] uppercase tracking-wide font-bold px-1.5 py-0.5 rounded-full text-maroon">Photo 2</div>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-pink-500 to-rose-700 text-white flex items-center justify-center text-2xl font-black shrink-0">
                {view.photo
                  ? <img src={view.photo} alt={view.name} className="w-full h-full object-cover" />
                  : view.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                {view.category && (() => {
                  const m = CATEGORY_META[view.category];
                  return <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full text-white bg-gradient-to-r ${m.color} mb-1`}>{m.icon} {m.label}</span>;
                })()}
                <div className="text-xl font-black text-maroon">{view.name}</div>
                <div className="text-sm text-gray-500">{view.email} · <span className="capitalize">{view.role}</span></div>
                {view.dateOfForm && <div className="text-xs text-gray-500 mt-0.5">Form date: {view.dateOfForm}</div>}
              </div>
            </div>



            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <InfoBox label="Age" value={view.age?.toString() ?? '—'} />
              <InfoBox label="Blood Group" value={view.bloodGroup ?? '—'} />
              <InfoBox label="Availability" value={view.availability ?? '—'} />
              <InfoBox label="Height" icon={Ruler} value={view.height ? `${view.height} cm` : '—'} />
              <InfoBox label="Weight" icon={Weight} value={view.weight ? `${view.weight} kg` : '—'} />
              <InfoBox label="BMI" icon={Activity} value={view.bmi?.toString() ?? '—'} />
              <InfoBox label="Occupation" value={view.occupation ?? '—'} />
              <InfoBox label="City" icon={MapPin} value={view.location ?? '—'} />
              <InfoBox label="Phone" icon={Phone} value={view.phone ?? '—'} highlight />
            </div>
            {view.address && <InfoBox label="Home Address" icon={Home} value={view.address} full />}
            {view.bio && (
              <div className="bg-pink-50 rounded-lg p-3">
                <div className="text-[11px] uppercase text-gray-500 font-semibold mb-1">Bio / Notes</div>
                <div className="text-sm text-gray-700">{view.bio}</div>
              </div>
            )}
            {view.checklist && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FlaskConical className="w-4 h-4 text-pink-600" />
                  <div className="font-bold text-maroon">Lab Info</div>
                </div>
                <Checklist checklist={view.checklist} onToggle={() => {}} readOnly />
              </div>
            )}
          </div>
          );
        })()}
      </Modal>

      {/* Lab-info editor modal */}
      <Modal open={!!labEditUser} onClose={() => setLabEditId(null)} title="Edit Lab Info" size="lg">
        {labEditUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-pink-50 rounded-xl p-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden bg-pink-500 text-white flex items-center justify-center font-bold shrink-0">
                {labEditUser.photo
                  ? <img src={labEditUser.photo} alt={labEditUser.name} className="w-full h-full object-cover" />
                  : labEditUser.name.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-maroon">{labEditUser.name}</div>
                <div className="text-xs text-gray-500">Tick items to mark as completed / ordered</div>
              </div>
            </div>
            {labEditUser.checklist && (
              <Checklist
                checklist={labEditUser.checklist}
                onToggle={(cat, k) => toggle(labEditUser.id, cat, k)}
              />
            )}
          </div>
        )}
      </Modal>

      {/* Password Edit Modal */}
      <Modal open={!!pwEditId} onClose={() => setPwEditId(null)} title="Change Password" size="sm">
        {pwEditUser && (
          <form onSubmit={savePassword} className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-xl mb-4">
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-pink-500 text-white flex items-center justify-center font-bold">
                {pwEditUser.photo ? <img src={pwEditUser.photo} className="w-full h-full object-cover" /> : pwEditUser.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-maroon truncate">{pwEditUser.name}</div>
                <div className="text-[10px] text-gray-500 truncate">{pwEditUser.email}</div>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-gray-500 mb-1">New Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  value={newPw}
                  onChange={e => setNewPw(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none"
                  placeholder="Enter new password"
                  required
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-2">
                This will update the login password for this user. The browser may ask to save the new credentials.
              </p>
            </div>

            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-sm shadow-lg hover:opacity-95 transition">
              Update Password
            </button>
          </form>
        )}
      </Modal>

      {/* Edit modal */}
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Edit Patient" size="lg">
        {edit && (
          <div className="space-y-3">
            {/* Photos */}
            <div>
              <div className="text-xs uppercase font-semibold text-gray-500 mb-2">Patient Photos</div>
              <div className="grid grid-cols-2 gap-3">
                <EditPhoto
                  label="Photo 1"
                  photo={edit.photo}
                  onChange={dataUrl => setEdit({ ...edit, photo: dataUrl })}
                  onRemove={() => setEdit({ ...edit, photo: undefined })}
                />
                <EditPhoto
                  label="Photo 2"
                  photo={edit.photo2}
                  onChange={dataUrl => setEdit({ ...edit, photo2: dataUrl })}
                  onRemove={() => setEdit({ ...edit, photo2: undefined })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['name','Name'], ['email','Email'], ['location','City'], ['phone','Phone'], ['occupation','Occupation']].map(([k, label]) => (
                <label key={k} className="block">
                  <div className="text-xs uppercase font-semibold text-gray-500 mb-1">{label}</div>
                  <input value={(edit as any)[k] ?? ''}
                    onChange={e => setEdit({ ...edit, [k]: e.target.value } as User)}
                    className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none" />
                </label>
              ))}
              <label className="col-span-2">
                <div className="text-xs uppercase font-semibold text-gray-500 mb-1">House Address</div>
                <input value={edit.address ?? ''}
                  onChange={e => setEdit({ ...edit, address: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none" />
              </label>
              <label>
                <div className="text-xs uppercase font-semibold text-gray-500 mb-1">Age</div>
                <input type="number" value={edit.age ?? ''}
                  onChange={e => setEdit({ ...edit, age: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none" />
              </label>
              <label>
                <div className="text-xs uppercase font-semibold text-gray-500 mb-1">Blood Group</div>
                <select value={edit.bloodGroup ?? ''}
                  onChange={e => setEdit({ ...edit, bloodGroup: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none bg-white">
                  <option value="">—</option>
                  {['O+','O-','A+','A-','B+','B-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              <label>
                <div className="text-xs uppercase font-semibold text-gray-500 mb-1">Height (cm)</div>
                <input type="number" value={edit.height ?? ''}
                  onChange={e => setEdit({ ...edit, height: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none" />
              </label>
              <label>
                <div className="text-xs uppercase font-semibold text-gray-500 mb-1">Weight (kg)</div>
                <input type="number" value={edit.weight ?? ''}
                  onChange={e => setEdit({ ...edit, weight: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none" />
              </label>
              <label>
                <div className="text-xs uppercase font-semibold text-gray-500 mb-1">Availability</div>
                <select value={edit.availability ?? ''}
                  onChange={e => setEdit({ ...edit, availability: e.target.value as any })}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none bg-white">
                  <option value="">—</option>
                  <option>Available</option><option>Busy</option><option>Consultation</option>
                </select>
              </label>
              <label>
                <div className="text-xs uppercase font-semibold text-gray-500 mb-1">Category</div>
                <select value={edit.category ?? ''}
                  onChange={e => setEdit({ ...edit, category: (e.target.value || undefined) as any })}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 outline-none bg-white">
                  <option value="">—</option>
                  {edit.role === 'man' && <><option value="sperm-donor">Sperm Donor</option><option value="patient">Patient</option></>}
                  {edit.role === 'woman' && <><option value="egg-donor">Egg Donor</option><option value="surrogate">Surrogate</option><option value="patient">Patient</option></>}
                </select>
              </label>
            </div>
            <button onClick={saveEdit}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold">
              Save Changes
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function EditPhoto({ label, photo, onChange, onRemove }: {
  label: string; photo?: string; onChange: (dataUrl: string) => void; onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleFile = (file: File) => {
    if (file.size > 2_000_000) { alert('Image must be under 2MB'); return; }
    const r = new FileReader();
    r.onload = () => onChange(r.result as string);
    r.readAsDataURL(file);
  };
  return (
    <div className="bg-white rounded-xl border border-pink-100 p-2">
      <div className="text-[10px] uppercase font-bold text-pink-600 mb-1.5">{label}</div>
      <div onClick={() => inputRef.current?.click()}
        className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-pink-50 to-rose-100 border-2 border-dashed border-pink-200 cursor-pointer hover:border-pink-400 flex items-center justify-center relative group">
        {photo ? (
          <>
            <img src={photo} alt={label} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
              <span className="text-white text-xs font-bold">Change</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center text-pink-500 text-[10px] font-semibold">
            <span className="text-2xl">📷</span>
            Upload
          </div>
        )}
      </div>
      {photo && (
        <button type="button" onClick={onRemove}
          className="mt-1.5 w-full text-[10px] text-rose-600 hover:text-rose-700 font-semibold">
          Remove
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
    </div>
  );
}

function CatChip({ label, active, onClick, color }: any) {
  return (
    <button onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
        active ? `bg-gradient-to-r ${color} text-white card-shadow` : 'bg-white border border-pink-200 text-gray-700 hover:border-pink-400'
      }`}>
      {label}
    </button>
  );
}

function InfoBox({ label, value, icon: Icon, highlight, full }: any) {
  return (
    <div className={`${full ? 'col-span-full' : ''} ${highlight ? 'bg-rose-50 border border-rose-200' : 'bg-pink-50'} rounded-lg p-3`}>
      <div className="text-[11px] uppercase text-gray-500 font-semibold flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />} {label}
      </div>
      <div className="text-sm text-maroon font-semibold break-words">{value}</div>
    </div>
  );
}
