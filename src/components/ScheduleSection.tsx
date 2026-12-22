import { useEffect, useMemo, useState } from 'react';
import { Clock, Radio } from 'lucide-react';
import type { DayOfWeek, ScheduleItem } from '../types/tv';

const DAYS: DayOfWeek[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const WEEKDAY_MAP: Record<string, DayOfWeek> = {
  Mon: 'Segunda',
  Tue: 'Terça',
  Wed: 'Quarta',
  Thu: 'Quinta',
  Fri: 'Sexta',
  Sat: 'Sábado',
  Sun: 'Domingo',
};

function getMaputoNow(): { day: DayOfWeek; minutes: number; timeLabel: string } {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Maputo',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || '0') % 24;
    const minute = Number(parts.find((p) => p.type === 'minute')?.value || '0');
    return {
      day: WEEKDAY_MAP[weekday] || 'Segunda',
      minutes: hour * 60 + minute,
      timeLabel: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    };
  } catch {
    const jsDays: DayOfWeek[] = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const h = now.getHours();
    const m = now.getMinutes();
    return {
      day: jsDays[now.getDay()] || 'Segunda',
      minutes: h * 60 + m,
      timeLabel: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    };
  }
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => Number(n) || 0);
  return h * 60 + m;
}

interface ScheduleSectionProps {
  schedule: ScheduleItem[];
}

export function ScheduleSection({ schedule }: ScheduleSectionProps) {
  const [nowInfo, setNowInfo] = useState(() => getMaputoNow());
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(() => getMaputoNow().day);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowInfo(getMaputoNow());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const todayPrograms = useMemo(() => {
    return schedule
      .filter((item) => item.day === nowInfo.day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedule, nowInfo.day]);

  const onAirProgram = useMemo(() => {
    return (
      todayPrograms.find((item) => {
        const start = toMinutes(item.startTime);
        const end = toMinutes(item.endTime);
        return nowInfo.minutes >= start && nowInfo.minutes < end;
      }) || null
    );
  }, [todayPrograms, nowInfo.minutes]);

  const nextProgramToday = useMemo(() => {
    return (
      todayPrograms.find((item) => toMinutes(item.startTime) > nowInfo.minutes) || null
    );
  }, [todayPrograms, nowInfo.minutes]);

  const onAirProgress = useMemo(() => {
    if (!onAirProgram) return 0;
    const start = toMinutes(onAirProgram.startTime);
    const end = toMinutes(onAirProgram.endTime);
    const span = Math.max(1, end - start);
    return Math.min(100, Math.max(0, Math.round(((nowInfo.minutes - start) / span) * 100)));
  }, [onAirProgram, nowInfo.minutes]);

  const dayPrograms = useMemo(() => {
    return schedule
      .filter((item) => item.day === selectedDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedule, selectedDay]);

  return (
    <section id="programacao" className="py-16 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
              Grelha Semanal · Maxixe {nowInfo.timeLabel} (CAT)
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1">
              Programação
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-navy-950 p-1 rounded-lg" role="tablist" aria-label="Dias da semana">
            {DAYS.map((day) => {
              const active = day === selectedDay;
              const isToday = day === nowInfo.day;
              return (
                <button
                  key={day}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDay(day)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white dark:bg-red-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                  }`}
                >
                  {day}
                  {isToday ? ' ·' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Faixa de destaque automático "NO AR" / "A seguir" */}
        {(onAirProgram || nextProgramToday) && (
          <div className="mb-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                {onAirProgram ? (
                  <>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                      <Radio className="w-3.5 h-3.5 animate-live-dot shrink-0" aria-hidden="true" />
                      <span>No Ar agora ({onAirProgram.startTime} — {onAirProgram.endTime})</span>
                    </div>
                    <p className="text-lg font-bold text-navy-900 dark:text-white mt-1">
                      {onAirProgram.programName}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Próximo programa hoje ({nextProgramToday?.startTime})
                    </p>
                    <p className="text-lg font-bold text-navy-900 dark:text-white mt-1">
                      {nextProgramToday?.programName}
                    </p>
                  </>
                )}
              </div>

              {onAirProgram && nextProgramToday && (
                <div className="sm:text-right text-xs text-slate-600 dark:text-slate-300 shrink-0">
                  <span className="font-medium text-slate-500 dark:text-slate-400">A seguir: </span>
                  <span className="font-bold text-navy-900 dark:text-white">{nextProgramToday.programName}</span>
                  <span className="font-mono tabular-nums ml-1.5">({nextProgramToday.startTime})</span>
                </div>
              )}
            </div>

            {onAirProgram && (
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 dark:bg-navy-800 overflow-hidden" aria-label={`Progresso do programa: ${onAirProgress}%`}>
                <div
                  className="h-full bg-red-600 transition-all duration-500"
                  style={{ width: `${onAirProgress}%` }}
                />
              </div>
            )}
          </div>
        )}

        <div className="border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {dayPrograms.length === 0 ? (
            <p className="py-10 text-sm text-slate-600 dark:text-slate-400 text-center">
              Ainda não existem programas registados para {selectedDay}.
            </p>
          ) : (
            dayPrograms.map((item) => {
              const isOnAir = onAirProgram?.id === item.id;
              const isNext = !isOnAir && nextProgramToday?.id === item.id && selectedDay === nowInfo.day;

              return (
                <div
                  key={item.id}
                  className={`py-5 px-3 -mx-3 rounded grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline transition-colors ${
                    isOnAir
                      ? 'bg-red-50/70 dark:bg-red-950/25'
                      : isNext
                      ? 'bg-slate-50/80 dark:bg-navy-950/60'
                      : ''
                  }`}
                >
                  <div className="sm:col-span-3 flex flex-wrap items-center gap-2 font-mono text-sm font-semibold tabular-nums text-red-600 dark:text-red-400">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {item.startTime} — {item.endTime}
                    </span>
                    {isOnAir && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-sans font-extrabold uppercase tracking-wider text-red-600 dark:text-red-400">
                        <Radio className="w-3 h-3 animate-live-dot" aria-hidden="true" />
                        No Ar
                      </span>
                    )}
                    {isNext && (
                      <span className="text-[11px] font-sans font-semibold text-navy-900 dark:text-slate-200">
                        · A seguir
                      </span>
                    )}
                  </div>
                  <div className="sm:col-span-6">
                    <h3 className="text-lg font-bold text-navy-900 dark:text-white">{item.programName}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{item.description}</p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-200">{item.host}</span>
                    {item.isSample && <span className="block italic mt-0.5">Programação de exemplo</span>}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
