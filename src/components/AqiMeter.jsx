import { motion } from 'framer-motion';

export default function AqiMeter({ aqi, status }) {
  const ringValue = Math.min(100, Math.max(0, aqi));

  return (
    <div className="aqi-card relative flex h-56 w-full max-w-[260px] items-center justify-center overflow-hidden rounded-[2rem] p-6">
      <motion.div
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-40 w-40 rounded-full border-[10px] border-slate-700/80"
          style={{ boxShadow: `0 0 30px rgba(34, 211, 238, 0.12)` }}
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background: `conic-gradient(from 220deg, #22d3ee 0deg, #22d3ee ${ringValue * 2.7}deg, rgba(15, 23, 42, 0.25) ${ringValue * 2.7}deg 360deg)`,
              borderRadius: '9999px',
            }}
          />
        </div>
      </motion.div>

      <div className="relative z-10 text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">AQI</p>
        <div className="mt-2 text-5xl font-bold text-white">{aqi}</div>
        <div className="mt-2 inline-flex rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-cyan-300 ring-1 ring-cyan-500/40">
          {status}
        </div>
      </div>
    </div>
  );
}
