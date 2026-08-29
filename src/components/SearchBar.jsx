import { Search, LocateFixed } from 'lucide-react';

export default function SearchBar({ value, onChange, onSearch, onDetectLocation, loading }) {
  return (
    <div className="glass-panel w-full rounded-2xl px-3 py-2 shadow-2xl shadow-slate-950/30">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-950/30 px-3 py-3">
          <Search size={18} className="text-slate-400" />
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onSearch();
            }}
            placeholder="Cari kota atau wilayah"
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400/80 placeholder:italic placeholder:drop-shadow-[0_0_12px_rgba(34,211,238,0.35)] focus:outline-none"
            style={{ textShadow: '0 0 18px rgba(34, 211, 238, 0.25)' }}
          />
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={loading}
        >
          {loading ? 'Memuat...' : 'Cari'}
        </button>

        <button
          type="button"
          onClick={onDetectLocation}
          className="hidden items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-3 text-cyan-300 transition hover:border-cyan-400 hover:bg-cyan-500/20 md:flex"
          aria-label="Deteksi lokasi saya"
        >
          <LocateFixed size={18} />
        </button>
      </div>

      <div className="mt-3 md:hidden">
        <button
          type="button"
          onClick={onDetectLocation}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2.5 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20"
        >
          <LocateFixed size={16} />
          Deteksi lokasi saya
        </button>
      </div>
    </div>
  );
}
