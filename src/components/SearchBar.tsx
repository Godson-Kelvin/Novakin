import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface Filters {
  query: string;
  minAge: string;
  maxAge: string;
  location: string;
  bloodGroup: string;
  availability: string;
}

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
}

export default function SearchBar({ filters, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-pink-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={filters.query}
            onChange={e => set({ query: e.target.value })}
            placeholder="Search by name, location…"
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-pink-200 focus:border-pink-500 focus:ring-4 focus:ring-pink-100 outline-none transition"
          />
        </div>
        <button
          onClick={() => setOpen(o => !o)}
          className="px-4 py-3 rounded-xl bg-white border border-pink-200 hover:border-pink-500 flex items-center gap-2 text-maroon font-medium"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white rounded-xl p-4 border border-pink-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <Field label="Min Age">
                <input type="number" value={filters.minAge} onChange={e => set({ minAge: e.target.value })}
                  className="input" placeholder="18" />
              </Field>
              <Field label="Max Age">
                <input type="number" value={filters.maxAge} onChange={e => set({ maxAge: e.target.value })}
                  className="input" placeholder="60" />
              </Field>
              <Field label="Location">
                <input value={filters.location} onChange={e => set({ location: e.target.value })}
                  className="input" placeholder="Lagos" />
              </Field>
              <Field label="Blood Group">
                <select value={filters.bloodGroup} onChange={e => set({ bloodGroup: e.target.value })} className="input">
                  <option value="">Any</option>
                  {['O+','O-','A+','A-','B+','B-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </Field>
              <Field label="Availability">
                <select value={filters.availability} onChange={e => set({ availability: e.target.value })} className="input">
                  <option value="">Any</option>
                  <option>Available</option>
                  <option>Busy</option>
                  <option>Consultation</option>
                </select>
              </Field>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`.input{width:100%;padding:.55rem .75rem;border-radius:.6rem;border:1px solid #fbcfe0;background:#fff;font-size:.875rem;outline:none}.input:focus{border-color:#ec4899;box-shadow:0 0 0 3px #fce7f3}`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[11px] uppercase font-semibold text-gray-500 mb-1">{label}</div>
      {children}
    </label>
  );
}
