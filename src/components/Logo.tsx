export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <img src="/herobaby.jpg" alt="NovaKin" className="w-11 h-11 rounded-2xl object-cover card-shadow" />
      {!compact && (
        <div className="leading-tight">
          <div className="font-extrabold text-xl text-maroon tracking-tight">NovaKin</div>
          <div className="text-[10px] uppercase tracking-widest text-pink-600 font-semibold">
            Donors · Surrogates · Fertility
          </div>
        </div>
      )}
    </div>
  );
}
