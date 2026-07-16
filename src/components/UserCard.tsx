import { motion } from 'framer-motion';
import { MapPin, Droplets, Calendar, Circle, Heart, Check } from 'lucide-react';
import type { User } from '../store/useStore';

interface Props {
  user: User;
  onView: () => void;
  index?: number;
  isChosen?: boolean;
  disabledChoose?: boolean;
}

const availabilityColor = (a?: string) =>
  a === 'Available' ? 'text-emerald-600 bg-emerald-50' :
  a === 'Busy' ? 'text-rose-600 bg-rose-50' :
  'text-amber-600 bg-amber-50';

export default function UserCard({ user, onView, index = 0, isChosen, disabledChoose }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -6, scale: 1.01 }}
      className={`bg-white rounded-2xl overflow-hidden border card-shadow group cursor-pointer relative ${
        isChosen ? 'border-emerald-400 ring-2 ring-emerald-200' : 'border-pink-100'
      }`}
      onClick={onView}
    >
      {isChosen && (
        <div className="absolute top-3 right-3 z-10 bg-emerald-500 text-white text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow">
          <Check className="w-3 h-3" /> Chosen
        </div>
      )}
      {disabledChoose && !isChosen && (
        <div className="absolute top-3 right-3 z-10 bg-gray-500/80 text-white text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded-full">
          Locked
        </div>
      )}
      <div className="h-28 bg-gradient-to-br from-pink-400 via-rose-500 to-fuchsia-600 relative">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_50%,white,transparent_50%)]" />
      </div>
      <div className="px-5 pb-5 -mt-12 relative">
        <div className="w-24 h-24 rounded-2xl bg-white p-1 mb-3 card-shadow">
          {user.photo ? (
            <img src={user.photo} alt={user.name} className="w-full h-full rounded-xl object-cover" />
          ) : (
            <div className="w-full h-full rounded-xl bg-gradient-to-br from-pink-500 to-rose-700 text-white flex items-center justify-center text-2xl font-black">
              {user.name.charAt(0)}
            </div>
          )}
        </div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-bold text-maroon text-lg leading-tight">{user.name}</div>
            <div className="text-xs text-gray-500">{user.occupation ?? '—'}</div>
          </div>
          <span className={`text-[10px] uppercase tracking-wide px-2 py-1 rounded-full font-semibold inline-flex items-center gap-1 ${availabilityColor(user.availability)}`}>
            <Circle className="w-2 h-2 fill-current" />
            {user.availability ?? 'N/A'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
          <Info icon={Calendar} label={`${user.age ?? '—'}y`} />
          <Info icon={MapPin} label={user.location ?? '—'} />
          <Info icon={Droplets} label={user.bloodGroup ?? '—'} />
        </div>

        <button className={`mt-4 w-full py-2.5 rounded-xl font-semibold text-sm group-hover:shadow-lg transition flex items-center justify-center gap-2 ${
          isChosen
            ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
            : 'bg-gradient-to-r from-pink-500 to-rose-600 text-white'
        }`}>
          <Heart className={`w-4 h-4 ${isChosen ? 'fill-current' : ''}`} />
          {isChosen ? 'Your Choice' : 'View Profile'}
        </button>
      </div>
    </motion.div>
  );
}

function Info({ icon: Icon, label }: any) {
  return (
    <div className="bg-pink-50 rounded-lg px-2 py-1.5 flex items-center gap-1.5">
      <Icon className="w-3.5 h-3.5 text-pink-600" />
      <span className="truncate text-gray-700">{label}</span>
    </div>
  );
}
