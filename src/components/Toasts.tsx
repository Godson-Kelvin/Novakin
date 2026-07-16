import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Toasts() {
  const toasts = useStore(s => s.toasts);
  const remove = useStore(s => s.removeToast);
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-[92vw] max-w-sm">
      <AnimatePresence>
        {toasts.map(t => {
          const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'error' ? XCircle : Info;
          const color =
            t.type === 'success'
              ? 'from-emerald-500 to-emerald-600'
              : t.type === 'error'
                ? 'from-rose-500 to-rose-600'
                : 'from-pink-500 to-rose-500';
          return (
            <motion.div
              key={t.id}
              initial={{ x: 60, opacity: 0, scale: 0.9 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: 60, opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="bg-white rounded-xl card-shadow border border-pink-100 overflow-hidden"
            >
              <div className="flex items-stretch">
                <div className={`w-1 bg-gradient-to-b ${color}`} />
                <div className="flex-1 p-3 flex items-start gap-2">
                  <Icon className={`w-5 h-5 mt-0.5 ${t.type === 'success' ? 'text-emerald-600' : t.type === 'error' ? 'text-rose-600' : 'text-pink-600'}`} />
                  <div className="flex-1 text-sm text-gray-800">{t.message}</div>
                  <button onClick={() => remove(t.id)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
