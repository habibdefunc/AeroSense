export default function InfoCard({ label, value, tone = 'cyan' }) {
  const toneClasses = {
    cyan: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-200',
    amber: 'border-amber-500/20 bg-amber-500/10 text-amber-200',
    emerald: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-200',
    red: 'border-red-500/20 bg-red-500/10 text-red-200',
  };

  const classes = toneClasses[tone] || toneClasses.cyan;

  return (
    <div className={`rounded-2xl border p-4 ${classes}`}>
      <p className="text-xs uppercase tracking-[0.2em] text-slate-300">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}
