import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import { cn } from '../../utils/format.js';

const ORDER = [1, 0, 2]; // visual arrangement: 2nd, 1st, 3rd
const HEIGHTS = { 0: 'h-20 sm:h-24', 1: 'h-28 sm:h-32', 2: 'h-16 sm:h-20' };
const TONES = {
  0: 'from-lime/40 to-transparent border-lime/40 text-lime',
  1: 'from-white/20 to-transparent border-white/20 text-body',
  2: 'from-amber-500/30 to-transparent border-amber-500/30 text-amber-400',
};

export default function Podium({ entries = [] }) {
  if (!entries.length) return null;

  return (
    <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
      {ORDER.map((index) => {
        const entry = entries[index];
        if (!entry) return <div key={index} />;
        return (
          <motion.div
            key={entry.userId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="flex flex-col items-center"
          >
            <div className="relative">
              <Avatar name={entry.name} seed={entry.avatar || entry.name} size={index === 0 ? 'lg' : 'md'} />
              {index === 0 && (
                <Crown className="absolute -top-4 left-1/2 h-5 w-5 -translate-x-1/2 rotate-12 text-lime" aria-hidden="true" />
              )}
            </div>
            <p className="mt-2 max-w-full truncate text-center text-xs font-bold text-body">{entry.name.split(' ')[0]}</p>
            <p className="font-mono text-xs text-lime">{entry.points} pts</p>
            <div className={cn('mt-2 w-full rounded-t-xl border-t-2 bg-gradient-to-b px-2 pt-3 text-center', HEIGHTS[index], TONES[index])}>
              <span className="font-display text-xl font-extrabold sm:text-2xl">#{entry.rank}</span>
              <p className="mt-1 text-[10px] text-muted">{entry.correct} correct</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
