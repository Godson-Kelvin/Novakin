import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, ArrowLeft } from 'lucide-react';
import PatientForm from '../components/PatientForm';
import { useStore } from '../store/useStore';

export default function AdminAddPatient() {
  const add = useStore(s => s.adminAddPatient);
  const push = useStore(s => s.pushToast);
  const nav = useNavigate();

  return (
    <div className="space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <button onClick={() => nav('/admin/users')}
            className="p-2 rounded-lg bg-white border border-pink-200 text-maroon hover:border-pink-500">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-maroon">Add New Patient</h1>
            <div className="text-sm text-gray-500">Register a patient with full clinical details.</div>
          </div>
        </div>
      </motion.div>

      <PatientForm
        submitLabel="Save Patient"
        onSubmit={(data) => {
          const res = add(data);
          if ('error' in res) {
            push({ type: 'error', message: res.error });
            return;
          }
          push({ type: 'success', message: `${res.name} has been added.` });
          nav('/admin/users');
        }}
      />
    </div>
  );
}
