import { Home, MapPinned, BarChart3, Info } from 'lucide-react';

const navIcons = {
  home: Home,
  map: MapPinned,
  chart: BarChart3,
  info: Info,
};

export default function NavItem({ item, active, onClick }) {
  const Icon = navIcons[item.icon] || Home;

  return (
    <button
      type="button"
      onClick={() => onClick(item.id)}
      className={`group relative flex items-center justify-center rounded-2xl p-3 transition-all duration-200 ${
        active ? 'bg-cyan-500/15 text-cyan-300 shadow-lg shadow-cyan-500/10' : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
      }`}
      aria-label={item.label}
    >
      <Icon size={18} />

      <span
        className={`pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 rounded-full border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-[10px] font-medium text-slate-200 opacity-0 transition-all duration-200 group-hover:opacity-100`}
      >
        {item.label}
      </span>
    </button>
  );
}
