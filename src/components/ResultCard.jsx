import { Smile, Meh, Frown, AlertTriangle } from 'lucide-react';

export default function ResultCard({ location, aqi, status, statusTone, recommendation, onReset, onToggleMap, onShowDetail, showMap }) {
  const statusClass =
    statusTone === 'emerald'
      ? 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/25'
      : statusTone === 'amber'
        ? 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/25'
        : statusTone === 'orange'
          ? 'bg-orange-500/15 text-orange-200 ring-1 ring-orange-400/25'
          : statusTone === 'red'
            ? 'bg-red-500/15 text-red-200 ring-1 ring-red-400/25'
            : 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/25';

  const FaceIcon =
    statusTone === 'emerald'
      ? Smile
      : statusTone === 'amber'
        ? Meh
        : statusTone === 'orange'
          ? Frown
          : statusTone === 'red'
            ? Frown
            : AlertTriangle;

  const statusText = status || 'Sedang';

  return (
    <section className="glass-panel mt-8 rounded-[2rem] p-5 md:p-7">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-cyan-300">Lokasi saat ini</p>
          <h3 className="mt-3 text-xl font-semibold text-white md:text-2xl">{location}</h3>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onShowDetail}
            className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-sm text-cyan-200 transition hover:bg-cyan-500/20"
          >
            Detail
          </button>

          <button
            type="button"
            onClick={onToggleMap}
            className="rounded-full border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-sm text-slate-100 transition hover:border-cyan-500/30 hover:text-cyan-200"
          >
            {showMap ? 'Sembunyikan peta' : 'Peta'}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-sm text-slate-200 transition hover:border-red-500/40 hover:text-red-200"
          >
            Reset pencarian
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-stretch lg:justify-between">
        <div className="rounded-[1.8rem] border border-cyan-500/20 bg-slate-900/60 p-5 md:min-w-[180px]">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">AQI</p>
          <div className="mt-4 text-5xl font-bold text-white md:text-6xl">{aqi}</div>
        </div>

        <div className="flex flex-1 flex-col gap-4 rounded-[1.5rem] border border-slate-800 bg-slate-900/50 p-4 md:p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Kualitas udara</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-lg font-semibold text-white">{statusText}</span>
              </div>
            </div>
            <div className="flex items-center justify-end">
              <span className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${statusClass}`}>
                <FaceIcon size={36} />
              </span>
            </div>
          </div>

          <div className={`rounded-2xl border px-3 py-3 text-sm ${statusClass}`}>
            <span className="font-medium text-white">Rekomendasi:</span> {recommendation}
          </div>
        </div>
      </div>
    </section>
  );
}
