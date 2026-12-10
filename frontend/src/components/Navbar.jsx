import { CheckSquare } from 'lucide-react';
import { useTodos } from '../hooks/useTodos';

export default function Navbar() {
  const { stats } = useTodos();
  const percentage =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              TaskFlow Kabir
            </h1>
            <p className="text-xs text-slate-500">MERN Stack Todo Manager</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-medium text-slate-500">Progress</p>
            <p className="text-sm font-semibold text-slate-800">
              {stats.completed} / {stats.total} completed
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-indigo-600 tabular-nums">
              {percentage}%
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

