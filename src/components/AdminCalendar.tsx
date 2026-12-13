import { useMemo, useState } from 'react';
import { LeadStatus, PatientLead, TIME_SLOTS, toIsoDate } from '../shared/leads';

interface AdminCalendarProps {
  leads: PatientLead[];
  selectedDate: string;
  selectedLeadId: number | null;
  selectedLead: PatientLead | null;
  onSelectDate: (isoDate: string) => void;
  onSelectLead: (id: number) => void;
  onBookForDateTime: (isoDate: string, time?: string) => void;
  onRescheduleLeadToDate: (leadId: number, isoDate: string, time?: string) => Promise<void>;
}

const MONTH_NAMES = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTH_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const FULL_WEEKDAYS = [
  'Воскресенье',
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
];

const WEEKDAY_HEADERS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const STATUS_LABELS: Record<LeadStatus, { label: string; cls: string }> = {
  new: { label: 'Новая', cls: 'text-light-secondary font-semibold' },
  progress: { label: 'Перезвонить', cls: 'text-light-on-surface-variant font-semibold' },
  booked: { label: 'Записан', cls: 'text-light-on-surface font-semibold' },
  completed: { label: 'Завершён', cls: 'text-emerald-700 font-semibold' },
  cancelled: { label: 'Отмена', cls: 'text-light-error font-semibold' },
};

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatFullRussianDate(iso: string): string {
  const dt = parseIsoDate(iso);
  return `${FULL_WEEKDAYS[dt.getDay()]}, ${dt.getDate()} ${MONTH_GENITIVE[dt.getMonth()]}`;
}

export function AdminCalendar({
  leads,
  selectedDate,
  selectedLeadId,
  selectedLead,
  onSelectDate,
  onSelectLead,
  onBookForDateTime,
  onRescheduleLeadToDate,
}: AdminCalendarProps) {
  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const initialDate = useMemo(() => parseIsoDate(selectedDate || todayIso), [selectedDate, todayIso]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  // Count non-cancelled appointments by ISO date
  const countsByDate = useMemo(() => {
    const map = new Map<string, { total: number; completed: number; active: number }>();
    for (const lead of leads) {
      if (!lead.appointmentDate || lead.status === 'cancelled') continue;
      const entry = map.get(lead.appointmentDate) ?? { total: 0, completed: 0, active: 0 };
      entry.total += 1;
      if (lead.status === 'completed') {
        entry.completed += 1;
      } else {
        entry.active += 1;
      }
      map.set(lead.appointmentDate, entry);
    }
    return map;
  }, [leads]);

  // Build Monday-first calendar cells for the current month view
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS getDay (0=Sun..6=Sat) to Monday-first offset (0=Mon..6=Sun)
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ iso: string; day: number; inMonth: boolean; isSunday: boolean }> = [];

    // Previous month trailing days
    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const dt = new Date(viewYear, viewMonth - 1, day);
      cells.push({
        iso: toIsoDate(dt),
        day,
        inMonth: false,
        isSunday: dt.getDay() === 0,
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(viewYear, viewMonth, day);
      cells.push({
        iso: toIsoDate(dt),
        day,
        inMonth: true,
        isSunday: dt.getDay() === 0,
      });
    }

    // Next month leading days to fill complete weeks (35 or 42 cells)
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      for (let day = 1; day <= needed; day++) {
        const dt = new Date(viewYear, viewMonth + 1, day);
        cells.push({
          iso: toIsoDate(dt),
          day,
          inMonth: false,
          isSunday: dt.getDay() === 0,
        });
      }
    }

    return cells;
  }, [viewYear, viewMonth]);

  const dayLeads = useMemo(() => {
    return leads
      .filter((lead) => lead.appointmentDate === selectedDate)
      .sort((a, b) => (a.appointmentTime || '99:99').localeCompare(b.appointmentTime || '99:99'));
  }, [leads, selectedDate]);

  const bookedTimesForDay = useMemo(() => {
    const set = new Set<string>();
    for (const lead of dayLeads) {
      if (lead.status !== 'cancelled' && lead.appointmentTime) {
        set.add(lead.appointmentTime);
      }
    }
    return set;
  }, [dayLeads]);

  const goToPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(toIsoDate(now));
  };

  const handleCellClick = (iso: string, inMonth: boolean) => {
    onSelectDate(iso);
    if (!inMonth) {
      const dt = parseIsoDate(iso);
      setViewYear(dt.getFullYear());
      setViewMonth(dt.getMonth());
    }
  };

  const selectedDateObj = parseIsoDate(selectedDate);
  const isSelectedSunday = selectedDateObj.getDay() === 0;
  const canMoveSelectedLeadHere =
    selectedLead !== null && selectedLead.appointmentDate !== selectedDate;

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Monthly Calendar Card */}
      <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h2>
            <button
              type="button"
              onClick={goToToday}
              className="px-2.5 py-1 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-body text-label-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Сегодня
            </button>
          </div>

          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={goToPrevMonth}
              aria-label="Предыдущий месяц"
              className="w-9 h-9 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              onClick={goToNextMonth}
              aria-label="Следующий месяц"
              className="w-9 h-9 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {WEEKDAY_HEADERS.map((wd, idx) => (
            <div
              key={wd}
              className={`py-1 font-body text-label-sm ${
                idx === 6 ? 'text-light-on-surface-variant/70' : 'text-light-on-surface-variant'
              }`}
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Day Cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell) => {
            const counts = countsByDate.get(cell.iso);
            const isSelected = cell.iso === selectedDate;
            const isToday = cell.iso === todayIso;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => handleCellClick(cell.iso, cell.inMonth)}
                className={`min-h-[64px] md:min-h-[72px] p-2 rounded-md border text-left flex flex-col justify-between transition-colors duration-state-change cursor-pointer ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : isToday
                      ? 'bg-light-surface-variant/50 text-light-on-surface border-light-primary/60 hover:bg-light-surface-variant/75'
                      : cell.inMonth
                        ? 'bg-light-surface text-light-on-surface border-light-outline-variant/40 hover:bg-light-surface-container-low'
                        : 'bg-light-surface-container-low/40 text-light-on-surface-variant/55 border-transparent hover:bg-light-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="font-body text-label-lg tabular-nums">{cell.day}</span>
                  {cell.isSunday && !counts && (
                    <span
                      className={`font-body text-[11px] ${
                        isSelected ? 'text-light-on-primary/80' : 'text-light-on-surface-variant/65'
                      }`}
                    >
                      Вых
                    </span>
                  )}
                </div>

                {counts && counts.total > 0 ? (
                  <span
                    className={`font-body text-[11px] tabular-nums leading-tight ${
                      isSelected ? 'text-light-on-primary font-semibold' : 'text-light-secondary font-semibold'
                    }`}
                  >
                    {counts.total} зап.
                  </span>
                ) : (
                  <span className="text-[11px] opacity-0" aria-hidden="true">
                    0
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Schedule & Slot Booking */}
      <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-sm">
          <div className="flex flex-col gap-0.5">
            <span className="font-body text-label-sm uppercase text-light-secondary">
              Расписание дня
            </span>
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {formatFullRussianDate(selectedDate)}
            </h3>
            <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {isSelectedSunday
                ? 'Воскресенье · по графику выходной (запись возможна вручную)'
                : `Записей на день: ${dayLeads.length}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {canMoveSelectedLeadHere && selectedLead && (
              <button
                type="button"
                onClick={() =>
                  void onRescheduleLeadToDate(
                    selectedLead.id,
                    selectedDate,
                    selectedLead.appointmentTime || '10:00'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-variant text-light-on-surface hover:bg-light-surface-container-high font-body text-label-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  event_repeat
                </span>
                <span>Перенести сюда ({selectedLead.name.split(' ')[0]})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onBookForDateTime(selectedDate)}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Записать на этот день</span>
            </button>
          </div>
        </div>

        {/* Appointments scheduled for selected day */}
        {dayLeads.length === 0 ? (
          <div className="py-gutter-md text-center font-body text-body-md text-light-on-surface-variant">
            На этот день пока нет записей. Выберите свободное время ниже или нажмите «Записать на этот день».
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant/40 border border-light-outline-variant/40 rounded-md overflow-hidden">
            {dayLeads.map((lead) => {
              const statusInfo = STATUS_LABELS[lead.status];
              const isSelected = lead.id === selectedLeadId;
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => onSelectLead(lead.id)}
                  className={`w-full text-left px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-gutter-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-light-surface-container-low'
                      : 'bg-light-surface-container-lowest hover:bg-light-surface-container-low/60'
                  }`}
                >
                  <div className="flex items-start gap-gutter-md min-w-0">
                    <span className="font-mono text-title-md text-light-secondary tabular-nums shrink-0 w-14">
                      {lead.appointmentTime || '—:—'}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-title-md text-light-on-surface truncate">
                        {lead.name}
                      </span>
                      <span className="font-body text-body-md text-light-on-surface-variant truncate">
                        {lead.service} · {lead.doctor}
                      </span>
                    </div>
                  </div>
                  <span className={`font-body text-label-sm whitespace-nowrap shrink-0 ${statusInfo.cls}`}>
                    {statusInfo.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Quick Time Slots for Selected Day */}
        <div className="flex flex-col gap-gutter-xs pt-1">
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Быстрая запись на выбранный день по времени:
          </span>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
            {TIME_SLOTS.map((time) => {
              const isBusy = bookedTimesForDay.has(time);
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => onBookForDateTime(selectedDate, time)}
                  className={`py-1.5 px-2 rounded-md border font-mono text-label-sm tabular-nums transition-colors cursor-pointer ${
                    isBusy
                      ? 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant/50 hover:bg-light-surface-container-high'
                      : 'bg-light-surface text-light-on-surface border-light-outline-variant/60 hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary'
                  }`}
                  title={isBusy ? `Время ${time} уже занято (можно записать к другому врачу)` : `Записать на ${time}`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
