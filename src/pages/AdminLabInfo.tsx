import { useMemo, useState } from 'react';
import { useStore, type User, type LabChecklist, CATEGORY_META } from '../store/useStore';
import { motion } from 'framer-motion';
import { FlaskConical, Edit3, Heart, Search } from 'lucide-react';
import Modal from '../components/Modal';
import Checklist from '../components/Checklist';

export default function AdminLabInfo() {
  const users = useStore(s => s.users);
  const toggle = useStore(s => s.toggleChecklistItem);
  const push = useStore(s => s.pushToast);
  const [editId, setEditId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const rows = useMemo(() =>
    users
      .filter(u => u.role === 'man' || u.role === 'woman')
      .filter(u => !query || u.name.toLowerCase().includes(query.toLowerCase()))
      .map(u => {
        const cl = u.checklist ?? ({} as LabChecklist);
        let total = 0, done = 0;
        Object.values(cl).forEach(cat => {
          if (!cat) return;
          Object.values(cat as Record<string, boolean>).forEach(v => { total++; if (v) done++; });
        });
        return { user: u, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
      })
      .sort((a, b) => b.pct - a.pct),
    [users, query]);

  const editUser = users.find(u => u.id === editId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-maroon">Lab Info</h1>
            <div className="text-sm text-gray-500">Add & update lab investigation info for each patient.</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 text-pink-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search patient…"
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-pink-200 focus:border-pink-500 outline-none" />
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {rows.map((r, i) => {
          const chosen = r.user.chosenId ? users.find(u => u.id === r.user.chosenId) : null;
          const meta = r.user.category ? CATEGORY_META[r.user.category] : null;
          return (
            <motion.div
              key={r.user.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              whileHover={{ y: -3 }}
              className="bg-white rounded-2xl border border-pink-100 card-shadow p-4"
            >
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 ${
                  r.user.role === 'man' ? 'bg-blue-500' : 'bg-pink-500'
                } text-white flex items-center justify-center font-bold`}>
                  {r.user.photo ? (
                    <img src={r.user.photo} alt={r.user.name} className="w-full h-full object-cover" />
                  ) : r.user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-bold text-maroon truncate">{r.user.name}</div>
                    {meta && (
                      <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full text-white bg-gradient-to-r ${meta.color}`}>
                        {meta.icon} {meta.short}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 capitalize">{r.user.role} · {r.done}/{r.total} tests</div>
                  {chosen && (
                    <div className="flex items-center gap-1 text-[10px] text-emerald-700 mt-0.5">
                      <Heart className="w-3 h-3 fill-current" /> chose {chosen.name}
                    </div>
                  )}
                  <div className="mt-2 h-2 bg-pink-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${r.pct}%` }} transition={{ delay: 0.2 + i * 0.03, duration: 0.6 }}
                      className="h-full bg-gradient-to-r from-pink-500 to-rose-600"
                    />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xl font-black text-pink-600">{r.pct}%</div>
                  <button onClick={() => setEditId(r.user.id)}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 to-rose-600 rounded-lg px-2.5 py-1">
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
        {rows.length === 0 && (
          <div className="col-span-full text-center py-10 text-gray-500">No patients found.</div>
        )}
      </div>

      <Modal open={!!editUser} onClose={() => setEditId(null)} title={editUser ? `${editUser.name} — Lab Info` : ''} size="lg">
        {editUser?.checklist && (
          <>
            <div className="bg-pink-50 border border-pink-100 rounded-xl p-3 mb-3 text-sm text-maroon">
              💡 Tap items below to add or remove them from this patient's lab info.
            </div>
            <Checklist
              checklist={editUser.checklist}
              onToggle={(cat, k) => {
                toggle(editUser.id, cat, k);
              }}
            />
            <button
              onClick={() => { push({ type: 'success', message: 'Lab info saved.' }); setEditId(null); }}
              className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold">
              Done
            </button>
          </>
        )}
      </Modal>
    </div>
  );
}

// legacy user prop unused (linter satisfaction)
export type _AdminLabInfoUser = User;
