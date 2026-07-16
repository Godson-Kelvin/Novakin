import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, FlaskConical, Beaker, ShieldAlert, Activity, TestTube } from 'lucide-react';
import { useState } from 'react';
import type { LabChecklist } from '../store/useStore';

interface Props {
  checklist: LabChecklist;
  onToggle: (category: keyof LabChecklist, key: string) => void;
  readOnly?: boolean;
}

const meta: Record<keyof LabChecklist, { title: string; icon: any; gradient: string }> = {
  investigation: { title: 'Investigation', icon: FlaskConical, gradient: 'from-pink-500 to-rose-600' },
  infectionScreen: { title: 'Infection Screen', icon: ShieldAlert, gradient: 'from-rose-500 to-fuchsia-600' },
  hormoneProfile: { title: 'Baseline Hormone Profile', icon: Activity, gradient: 'from-fuchsia-500 to-pink-600' },
  biochemistry: { title: 'Biochemistry', icon: Beaker, gradient: 'from-rose-600 to-pink-500' },
  semenAnalysis: { title: 'Semen Analysis', icon: TestTube, gradient: 'from-pink-600 to-red-500' },
};

export default function Checklist({ checklist, onToggle, readOnly }: Props) {
  const categories = Object.keys(checklist).filter(k => checklist[k as keyof LabChecklist]) as (keyof LabChecklist)[];

  return (
    <div className="space-y-4">
      {categories.map((cat, i) => (
        <Section
          key={cat}
          index={i}
          category={cat}
          items={checklist[cat] as Record<string, boolean>}
          onToggle={(k) => !readOnly && onToggle(cat, k)}
          readOnly={readOnly}
        />
      ))}
    </div>
  );
}

function Section({
  category, items, onToggle, index, readOnly,
}: {
  category: keyof LabChecklist;
  items: Record<string, boolean>;
  onToggle: (key: string) => void;
  index: number;
  readOnly?: boolean;
}) {
  const [open, setOpen] = useState(index < 2);
  const m = meta[category];
  const Icon = m.icon;
  const total = Object.keys(items).length;
  const done = Object.values(items).filter(Boolean).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl border border-pink-100 overflow-hidden card-shadow"
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-3 p-4 hover:bg-pink-50/50 transition"
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.gradient} flex items-center justify-center text-white`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="font-bold text-maroon">{m.title}</div>
            <div className="text-xs text-gray-500">{done} / {total} completed</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-24 h-2 bg-pink-100 rounded-full overflow-hidden hidden sm:block">
            <motion.div
              className="h-full bg-gradient-to-r from-pink-500 to-rose-600"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <span className="text-sm font-semibold text-pink-600 w-10 text-right">{pct}%</span>
          <motion.div animate={{ rotate: open ? 180 : 0 }}>
            <ChevronDown className="w-5 h-5 text-gray-400" />
          </motion.div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {Object.entries(items).map(([key, val]) => (
                <motion.button
                  key={key}
                  whileHover={{ scale: readOnly ? 1 : 1.02 }}
                  whileTap={{ scale: readOnly ? 1 : 0.98 }}
                  onClick={() => onToggle(key)}
                  disabled={readOnly}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${
                    val
                      ? 'bg-gradient-to-r from-pink-500/10 to-rose-500/10 border-pink-300'
                      : 'bg-white border-pink-100 hover:border-pink-300'
                  } ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border-2 shrink-0 ${
                    val ? 'bg-gradient-to-br from-pink-500 to-rose-600 border-transparent' : 'border-pink-300 bg-white'
                  }`}>
                    <AnimatePresence>
                      {val && (
                        <motion.div
                          initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                        >
                          <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <span className={`text-sm ${val ? 'text-maroon font-semibold' : 'text-gray-700'}`}>{key}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
