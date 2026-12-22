import { useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import type { DayOfWeek, ScheduleItem } from '../types/tv';

const DAYS: DayOfWeek[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

function getCurrentDayPt(): DayOfWeek {
  const jsDay = new Date().getDay();
  const map: Record<number, DayOfWeek> = {
    0: 'Domingo',
    1: 'Segunda',
    2: 'Terça',
    3: 'Quarta',
    4: 'Quinta',
    5: 'Sexta',
    6: 'Sábado',
  };
  return map[jsDay] || 'Segunda';
}

interface ScheduleSectionProps {
  schedule: ScheduleItem[];
}

export function ScheduleSection({ schedule }: ScheduleSectionProps) {
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(() => getCurrentDayPt());

  const dayPrograms = useMemo(() => {
    return schedule
      .filter((item) => item.day === selectedDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedule, selectedDay]);

  return (
    <section id="programacao" className="py-16 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
              Grelha Semanal · Hora de Moçambique (CAT)
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1">
              Programação
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-navy-950 p-1 rounded-lg" role="tablist" aria-label="Dias da semana">
            {DAYS.map((day) => {
              const active = day === selectedDay;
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
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {dayPrograms.length === 0 ? (
            <p className="py-10 text-sm text-slate-600 dark:text-slate-400 text-center">
              Ainda não existem programas registados para {selectedDay}.
            </p>
          ) : (
            dayPrograms.map((item) => (
              <div
                key={item.id}
                className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
              >
                <div className="sm:col-span-3 flex items-center gap-2 font-mono text-sm font-semibold tabular-nums text-red-600 dark:text-red-400">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {item.startTime} — {item.endTime}
                  </span>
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
            ))
          )}
        </div>
      </div>
    </section>
  );
}
