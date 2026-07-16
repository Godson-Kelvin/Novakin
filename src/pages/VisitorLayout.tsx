import { Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import Logo from '../components/Logo';
import { useStore } from '../store/useStore';

export default function VisitorLayout() {
  const nav = useNavigate();
  const logout = useStore(s => s.logout);
  const push = useStore(s => s.pushToast);

  return (
    <div className="min-h-screen bg-clinic-gradient">
      <header className="bg-white/90 backdrop-blur border-b border-pink-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <div className="hidden sm:block text-xs text-gray-500">Visitor Access</div>
            <button
              onClick={() => { logout(); push({ type: 'success', message: 'Logged out.' }); nav('/'); }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-rose-700 hover:bg-rose-50"
            >
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </div>
        </div>
      </header>
      <main>
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
          className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
