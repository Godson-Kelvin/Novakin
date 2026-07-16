import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';

export default function DashboardLayout({ base }: { base: string }) {
  return (
    <div className="min-h-screen bg-clinic-gradient flex flex-col">
      <Sidebar base={base} />
      <main className="flex-1 min-w-0">
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
          className="px-4 sm:px-6 lg:px-8 pt-6 pb-8 max-w-[1400px] mx-auto w-full"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
