import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Clock, Flame, Star, Trophy } from 'lucide-react';
import { useWortiva } from '../context/WortivaContext';
import {
  buildLast7DaysSeries,
  getLocalDateKey,
  TOTAL_CURATED_LESSONS,
} from '../services/progressEngine';

export function ProgressScreen() {
  const { state, effectiveStreakDays, progressPct, t, navigate } = useWortiva();
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'year'>('week');
  const [totalLessonsCount, setTotalLessonsCount] = useState<number>(TOTAL_CURATED_LESSONS);

  useEffect(() => {
    let mounted = true;
    import('../data/learningContent').then(({ LEARNING_LESSONS }) => {
      if (mounted) setTotalLessonsCount(LEARNING_LESSONS.length);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const chartItems = useMemo(() => {
    if (timeframe === 'week') {
      return buildLast7DaysSeries(state.dailyActivity, state.timezone);
    }

    if (timeframe === 'month') {
      const baselineWeek = 140;
      const buckets: Array<{ label: string; pct: number }> = [];
      for (let w = 3; w >= 0; w--) {
        let mins = 0;
        for (let d = 0; d < 7; d++) {
          const offset = w * 7 + d;
          const key = getLocalDateKey(
            state.timezone,
            new Date(Date.now() - offset * 24 * 60 * 60 * 1000)
          );
          mins += state.dailyActivity[key]?.minutes ?? 0;
        }
        buckets.push({
          label: `W${4 - w}`,
          pct: Math.min(100, Math.round((mins / baselineWeek) * 100)),
        });
      }
      return buckets;
    }

    const now = new Date();
    const baselineMonth = 400;
    const months: Array<{ label: string; pct: number }> = [];
    for (let m = 5; m >= 0; m--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const ym = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, '0')}`;
      let mins = 0;
      for (const [k, rec] of Object.entries(state.dailyActivity)) {
        if (k.startsWith(ym)) mins += rec.minutes;
      }
      const label = new Intl.DateTimeFormat('de-DE', { month: 'short' }).format(ref);
      months.push({
        label,
        pct: Math.min(100, Math.round((mins / baselineMonth) * 100)),
      });
    }
    return months;
  }, [timeframe, state.dailyActivity, state.timezone]);

  const series = chartItems.map((i) => i.pct);
  const labels = chartItems.map((i) => i.label);

  const width = 560;
  const height = 180;
  const padX = 28;
  const padY = 20;
  const stepX = (width - padX * 2) / Math.max(1, series.length - 1);

  const points = series.map((val, idx) => {
    const x = padX + idx * stepX;
    const y = height - padY - (val / 100) * (height - padY * 2);
    return { x, y, val };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 0
      ? `M ${points[0].x},${height - padY} L ${points
          .map((p) => `${p.x},${p.y}`)
          .join(' L ')} L ${points[points.length - 1].x},${height - padY} Z`
      : '';

  const learnedWords = state.flashcards.filter((c) => c.repetitions > 0).length;
  const hours = (state.studyMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Timeframe Switcher */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 w-fit">
        {(
          [
            ['week', t.progress.thisWeek],
            ['month', t.progress.thisMonth],
            ['year', t.progress.thisYear],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTimeframe(id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold min-h-[38px] ${
              timeframe === id
                ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Real Activity SVG Chart */}
      <section className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {t.progress.title}
          </h3>
          <span className="px-3 py-1 rounded-lg bg-[#F5A623] text-[#081226] text-xs font-extrabold tabular-nums">
            {progressPct}%
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full h-52 min-w-[320px]">
            <defs>
              <linearGradient id="wortivaArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = height - padY - (tick / 100) * (height - padY * 2);
              return (
                <g key={tick}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.1"
                  />
                  <text
                    x={4}
                    y={y + 4}
                    fontSize="10"
                    fill="currentColor"
                    opacity="0.45"
                    className="font-mono-tabular"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}
            {areaPath && <path d={areaPath} fill="url(#wortivaArea)" />}
            {polyline && (
              <polyline
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyline}
              />
            )}
            {points.map((p, idx) => (
              <g key={idx}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={idx === points.length - 1 ? 6 : 4}
                  fill={idx === points.length - 1 ? '#F5A623' : '#38BDF8'}
                  stroke="#0B1730"
                  strokeWidth="2"
                />
                <text
                  x={p.x}
                  y={height + 10}
                  textAnchor="middle"
                  fontSize="11"
                  fill="currentColor"
                  opacity="0.6"
                >
                  {labels[idx]}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* 4 Genuine KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {effectiveStreakDays}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.progress.streakDays}</p>
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-yellow-500/15 text-yellow-500 flex items-center justify-center shrink-0">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {state.xpPoints}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.progress.points}</p>
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {learnedWords}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.progress.learnedWords}</p>
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 text-cyan-500 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {hours} h
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.progress.studyTime}</p>
          </div>
        </div>
      </div>

      {/* Curriculum Completion Summary (No user level tracking) */}
      <button
        type="button"
        onClick={() => navigate('learning')}
        className="w-full rounded-3xl bg-[#F5A623]/15 border border-[#F5A623]/40 p-6 flex items-center gap-4 text-start hover:bg-[#F5A623]/20 transition-colors"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#F5A623] text-[#081226] flex items-center justify-center shrink-0">
          <Trophy className="w-7 h-7" />
        </div>
        <div>
          <h4 className="font-display text-lg font-extrabold text-amber-700 dark:text-amber-300">
            {state.completedLessonIds.length > 0 ? t.progress.greatJob : t.home.studyToday}
          </h4>
          <p className="text-sm text-slate-700 dark:text-slate-200 mt-0.5 tabular-nums">
            {state.completedLessonIds.length} / {totalLessonsCount} Aufgaben abgeschlossen
          </p>
        </div>
      </button>
    </div>
  );
}
