import { useMemo, useState } from 'react';
import { ADMIN_DOCTORS, CLINIC_INFO, LeadStatus, PatientLead } from '../data/clinicData';
import { getOffsetIsoDate, TIME_SLOTS, toIsoDate } from '../shared/leads';
import { AdminCalendar } from './AdminCalendar';
import { NewLeadModal, NewLeadPayload } from './NewLeadModal';
import { SmartImage } from './SmartImage';

interface AdminPanelProps {
  leads: PatientLead[];
  adminLogin: string;
  loading: boolean;
  errorMessage: string;
  onUpdateLead: (id: number, patch: Partial<PatientLead>) => Promise<void>;
  onAddLead: (payload: NewLeadPayload) => Promise<number | null>;
  onLogout: () => Promise<void>;
  onBackToSite: () => void;
}

type AdminTab = 'list' | 'calendar';

const STATUS_FILTERS: Array<{ id: 'all' | LeadStatus; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'new', label: 'Новые' },
  { id: 'progress', label: 'Перезвонить' },
  { id: 'booked', label: 'Записан' },
  { id: 'completed', label: 'Завершён' },
  { id: 'cancelled', label: 'Отмена' },
];

const STATUS_DISPLAY: Record<LeadStatus, { label: string; cls: string }> = {
  new: { label: 'Новая', cls: 'text-light-secondary font-semibold' },
  progress: { label: 'Перезвонить', cls: 'text-light-on-surface-variant font-semibold' },
  booked: { label: 'Записан', cls: 'text-light-on-surface font-semibold' },
  completed: { label: 'Завершён', cls: 'text-emerald-700 font-semibold' },
  cancelled: { label: 'Отмена', cls: 'text-light-error font-semibold' },
};

const TODAY_WEEKDAYS = [
  'воскресенье',
  'понедельник',
  'вторник',
  'среда',
  'четверг',
  'пятница',
  'суббота',
];

const TODAY_MONTHS = [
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

function formatHeaderToday(): string {
  const now = new Date();
  return `Сегодня, ${TODAY_WEEKDAYS[now.getDay()]} · ${now.getDate()} ${TODAY_MONTHS[now.getMonth()]}`;
}

export function AdminPanel({
  leads,
  adminLogin,
  loading,
  errorMessage,
  onUpdateLead,
  onAddLead,
  onLogout,
  onBackToSite,
}: AdminPanelProps) {
  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const headerDateLabel = useMemo(() => formatHeaderToday(), []);

  const [activeTab, setActiveTab] = useState<AdminTab>('list');
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [doctorFilter, setDoctorFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number>(() => leads[0]?.id ?? 1);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newModalPrefill, setNewModalPrefill] = useState<{ date: string; time: string }>({
    date: '',
    time: '',
  });

  const kpis = useMemo(() => {
    return {
      newCount: leads.filter((l) => l.status === 'new').length,
      progressCount: leads.filter((l) => l.status === 'progress').length,
      bookedCount: leads.filter((l) => l.status === 'booked').length,
      completedCount: leads.filter((l) => l.status === 'completed').length,
      totalCount: leads.length,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      const matchStatus = statusFilter === 'all' || l.status === statusFilter;
      const matchDoc = doctorFilter === 'all' || l.doctor === doctorFilter;
      const matchQ =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.service.toLowerCase().includes(q);
      return matchStatus && matchDoc && matchQ;
    });
  }, [leads, statusFilter, doctorFilter, searchQuery]);

  const selectedLead = useMemo(() => {
    return leads.find((l) => l.id === selectedId) ?? filteredLeads[0] ?? leads[0] ?? null;
  }, [leads, selectedId, filteredLeads]);

  const openNewLeadModal = (date = '', time = '') => {
    setNewModalPrefill({ date, time });
    setNewModalOpen(true);
  };

  const handleCreateLead = async (payload: NewLeadPayload) => {
    const createdId = await onAddLead(payload);
    if (createdId !== null) {
      setSelectedId(createdId);
      if (payload.appointmentDate) {
        setSelectedDate(payload.appointmentDate);
      }
    }
  };

  const handleRescheduleToDate = async (leadId: number, isoDate: string, time?: string) => {
    const patch: Partial<PatientLead> = { appointmentDate: isoDate };
    if (time !== undefined) {
      patch.appointmentTime = time;
    }
    const lead = leads.find((item) => item.id === leadId);
    if (lead && (lead.status === 'new' || lead.status === 'progress') && isoDate) {
      patch.status = 'booked';
    }
    await onUpdateLead(leadId, patch);
  };

  const quickDates = useMemo(() => {
    return [
      { label: 'Сегодня', iso: getOffsetIsoDate(0) },
      { label: 'Завтра', iso: getOffsetIsoDate(1) },
      { label: '+2 дня', iso: getOffsetIsoDate(2) },
      { label: '+3 дня', iso: getOffsetIsoDate(3) },
    ];
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant/60">
        <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-md md:gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="flex items-center gap-gutter-sm cursor-pointer shrink-0"
              title="Вернуться на сайт клиники"
            >
              <SmartImage
                src={CLINIC_INFO.logoUrl}
                alt="Логотип Demokrat"
                className="w-9 h-9 rounded-md object-cover shrink-0"
                fallbackIcon="dentistry"
              />
              <span className="font-headline text-title-lg text-light-on-surface tracking-tight whitespace-nowrap">
                Demokrat
              </span>
            </button>
            <span className="hidden sm:inline font-body text-label-sm text-light-on-surface-variant whitespace-nowrap">
              · Панель администратора
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm md:gap-gutter-lg shrink-0">
            <span className="font-body text-body-md text-light-on-surface-variant hidden lg:inline tabular-nums whitespace-nowrap">
              Тараз · {CLINIC_INFO.address} · {CLINIC_INFO.hours}
            </span>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-body text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span className="hidden sm:inline">Сайт клиники</span>
            </button>

            <button
              type="button"
              onClick={() => openNewLeadModal(activeTab === 'calendar' ? selectedDate : '', '')}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Новая заявка</span>
            </button>

            <button
              type="button"
              onClick={() => void onLogout()}
              title={`Выйти (${adminLogin})`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:text-light-error hover:border-light-error/40 font-body text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                logout
              </span>
              <span className="hidden md:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Page Heading + View Switcher + Live KPI Strip */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 md:gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                Входящие заявки пациентов
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Отмечайте звонки, планируйте приёмы по дням в календаре и отмечайте завершённые визиты.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                {headerDateLabel}
              </span>

              {/* Segmented View Toggle: List vs Daily Calendar */}
              <div
                className="inline-flex items-center p-1 rounded-lg bg-light-surface-container border border-light-outline-variant/60"
                role="tablist"
                aria-label="Режим отображения"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'list'}
                  onClick={() => setActiveTab('list')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-body text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'list'
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    list_alt
                  </span>
                  <span>Список заявок</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'calendar'}
                  onClick={() => setActiveTab('calendar')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-body text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'calendar'
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    calendar_month
                  </span>
                  <span>Календарь по дням</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-sm md:gap-gutter-md items-stretch">
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex flex-col gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Новые (ждут звонка)
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg text-light-secondary tabular-nums">
                {kpis.newCount}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex flex-col gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                В работе / перезвонить
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg text-light-on-surface tabular-nums">
                {kpis.progressCount}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex flex-col gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Записаны на приём
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg text-light-on-surface tabular-nums">
                {kpis.bookedCount}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex flex-col gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Завершены
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg text-emerald-700 tabular-nums">
                {kpis.completedCount}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex flex-col gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Всего заявок
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg text-light-on-surface tabular-nums">
                {kpis.totalCount}
              </span>
            </div>
          </div>
        </section>

        {/* Filters & Search */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Фильтр по статусу">
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(filter.id)}
                  className={`px-3.5 py-1.5 rounded-lg font-body text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm w-full lg:w-auto">
            <label htmlFor="doctor-filter" className="sr-only">
              Врач
            </label>
            <select
              id="doctor-filter"
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">Все врачи</option>
              {ADMIN_DOCTORS.map((doc) => (
                <option key={doc.value} value={doc.value}>
                  {doc.filterLabel}
                </option>
              ))}
            </select>

            <label htmlFor="lead-search" className="sr-only">
              Поиск пациента
            </label>
            <div className="relative flex-1 sm:flex-initial">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="lead-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Имя или телефон..."
                className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </div>
        </section>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-light-error/30 bg-light-error-container px-gutter-md py-3 font-body text-body-md text-light-on-error-container"
          >
            {errorMessage}
          </div>
        )}

        {/* Main Split Workspace: List OR Calendar (8 cols) + Inspector (4 cols) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Primary Area (Table or Daily Calendar) */}
          <div className="lg:col-span-8">
            {activeTab === 'calendar' ? (
              <AdminCalendar
                leads={filteredLeads}
                selectedDate={selectedDate}
                selectedLeadId={selectedLead?.id ?? null}
                selectedLead={selectedLead}
                onSelectDate={setSelectedDate}
                onSelectLead={setSelectedId}
                onBookForDateTime={(isoDate, time) => openNewLeadModal(isoDate, time ?? '')}
                onRescheduleLeadToDate={handleRescheduleToDate}
              />
            ) : (
              <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 overflow-hidden">
                {loading ? (
                  <div className="p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                    Загрузка заявок...
                  </div>
                ) : filteredLeads.length === 0 ? (
                  <div className="p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                    <p className="font-body text-body-lg text-light-on-surface-variant">
                      По выбранным фильтрам заявок нет.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('all');
                        setDoctorFilter('all');
                        setSearchQuery('');
                      }}
                      className="px-gutter-md py-2 rounded-md bg-light-surface-container-low text-light-secondary font-body text-label-lg hover:bg-light-surface-variant transition-colors cursor-pointer"
                    >
                      Сбросить фильтры
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                          <th className="py-3 px-4 font-body text-label-sm text-light-on-surface-variant whitespace-nowrap">
                            Пациент
                          </th>
                          <th className="py-3 px-4 font-body text-label-sm text-light-on-surface-variant whitespace-nowrap">
                            Услуга и врач
                          </th>
                          <th className="py-3 px-4 font-body text-label-sm text-light-on-surface-variant whitespace-nowrap">
                            Дата и время
                          </th>
                          <th className="py-3 px-4 font-body text-label-sm text-light-on-surface-variant whitespace-nowrap">
                            Статус
                          </th>
                          <th className="py-3 px-4 font-body text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                            Связь
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant/40">
                        {filteredLeads.map((lead) => {
                          const statusInfo = STATUS_DISPLAY[lead.status];
                          const isSelected = selectedLead?.id === lead.id;
                          return (
                            <tr
                              key={lead.id}
                              onClick={() => setSelectedId(lead.id)}
                              className={`cursor-pointer transition-colors duration-state-change ${
                                isSelected
                                  ? 'bg-light-surface-container-low'
                                  : 'hover:bg-light-surface-container-low/60'
                              }`}
                            >
                              <td className="py-3.5 px-4">
                                <div className="flex flex-col">
                                  <span className="font-body text-title-md text-light-on-surface whitespace-nowrap">
                                    {lead.name}
                                  </span>
                                  <span className="font-body text-body-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                                    {lead.phone}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex flex-col min-w-[180px]">
                                  <span className="font-body text-body-md text-light-on-surface">
                                    {lead.service}
                                  </span>
                                  <span className="font-body text-label-sm text-light-secondary">
                                    {lead.doctor}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="font-body text-body-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                                  {lead.slot}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`font-body text-label-sm whitespace-nowrap ${statusInfo.cls}`}>
                                  {statusInfo.label}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <a
                                  href={`https://api.whatsapp.com/send/?phone=${lead.rawPhone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`Написать ${lead.name} в WhatsApp`}
                                  className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-variant text-light-on-surface hover:bg-light-primary hover:text-light-on-primary transition-colors"
                                >
                                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    chat
                                  </span>
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lead Detail Inspector */}
          {selectedLead && (
            <aside className="lg:col-span-4 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md lg:sticky lg:top-20">
              <div className="flex items-start justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-sm">
                <div className="flex flex-col gap-1">
                  <span className="font-body text-label-sm uppercase text-light-secondary">
                    Карточка заявки
                  </span>
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    {selectedLead.name}
                  </h2>
                  <a
                    href={`tel:+${selectedLead.rawPhone}`}
                    className="font-body text-body-md text-light-secondary tabular-nums hover:underline"
                  >
                    {selectedLead.phone}
                  </a>
                </div>
                <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                  {selectedLead.created}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    Запрошенная услуга
                  </span>
                  <span className="font-body text-body-md text-light-on-surface font-medium">
                    {selectedLead.service}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="insp-status" className="font-body text-label-lg text-light-on-surface">
                    Статус заявки
                  </label>
                  <select
                    id="insp-status"
                    value={selectedLead.status}
                    onChange={(e) =>
                      void onUpdateLead(selectedLead.id, { status: e.target.value as LeadStatus })
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="new">Новая — ждёт звонка</option>
                    <option value="progress">В работе — перезвонить</option>
                    <option value="booked">Записан на приём</option>
                    <option value="completed">Завершён — приём прошёл</option>
                    <option value="cancelled">Отменена</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="insp-doctor" className="font-body text-label-lg text-light-on-surface">
                    Назначенный врач
                  </label>
                  <select
                    id="insp-doctor"
                    value={selectedLead.doctor}
                    onChange={(e) => void onUpdateLead(selectedLead.id, { doctor: e.target.value })}
                    className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    {ADMIN_DOCTORS.map((doc) => (
                      <option key={doc.value} value={doc.value}>
                        {doc.value}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date & Time Rescheduling Controls */}
                <div className="flex flex-col gap-1.5 pt-1 border-t border-light-outline-variant/40">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Запись / перенос на день
                    </span>
                    {selectedLead.appointmentDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(selectedLead.appointmentDate);
                          setActiveTab('calendar');
                        }}
                        className="font-body text-label-sm text-light-secondary hover:underline cursor-pointer whitespace-nowrap"
                      >
                        В календаре
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-xs">
                    <div className="flex flex-col gap-0.5">
                      <label htmlFor="insp-date" className="sr-only">
                        Дата приёма
                      </label>
                      <input
                        id="insp-date"
                        type="date"
                        value={selectedLead.appointmentDate}
                        onChange={(e) => {
                          const nextDate = e.target.value;
                          void handleRescheduleToDate(selectedLead.id, nextDate);
                          if (nextDate) setSelectedDate(nextDate);
                        }}
                        className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-2.5 py-2 font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <label htmlFor="insp-time" className="sr-only">
                        Время приёма
                      </label>
                      <select
                        id="insp-time"
                        value={selectedLead.appointmentTime}
                        onChange={(e) =>
                          void onUpdateLead(selectedLead.id, { appointmentTime: e.target.value })
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-2.5 py-2 font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      >
                        <option value="">Уточняется</option>
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Quick one-click day shift buttons */}
                  <div className="grid grid-cols-4 gap-1">
                    {quickDates.map((qd) => {
                      const isCurrent = selectedLead.appointmentDate === qd.iso;
                      return (
                        <button
                          key={qd.iso}
                          type="button"
                          onClick={() => {
                            void handleRescheduleToDate(
                              selectedLead.id,
                              qd.iso,
                              selectedLead.appointmentTime || '11:00'
                            );
                            setSelectedDate(qd.iso);
                          }}
                          className={`py-1 px-1.5 rounded-sm border font-body text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                            isCurrent
                              ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                              : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant/60 hover:bg-light-surface-container'
                          }`}
                        >
                          {qd.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="insp-note" className="font-body text-label-lg text-light-on-surface">
                    Комментарий администратора
                  </label>
                  <textarea
                    id="insp-note"
                    rows={2}
                    value={selectedLead.note}
                    onChange={(e) => void onUpdateLead(selectedLead.id, { note: e.target.value })}
                    placeholder="Например: просит напомнить за 2 часа..."
                    className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </div>

              {selectedLead.status !== 'completed' && selectedLead.status !== 'cancelled' && (
                <button
                  type="button"
                  onClick={() => void onUpdateLead(selectedLead.id, { status: 'completed' })}
                  className="w-full py-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 font-body text-label-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    task_alt
                  </span>
                  <span>Отметить как завершённый</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-gutter-sm">
                <a
                  href={`tel:+${selectedLead.rawPhone}`}
                  className="py-2.5 rounded-md bg-light-surface-variant text-light-on-surface font-body text-label-lg flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-high transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    call
                  </span>
                  <span>Позвонить</span>
                </a>
                <a
                  href={`https://api.whatsapp.com/send/?phone=${selectedLead.rawPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg flex items-center justify-center gap-gutter-xs hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    chat
                  </span>
                  <span>WhatsApp</span>
                </a>
              </div>
            </aside>
          )}
        </section>
      </main>

      <NewLeadModal
        isOpen={newModalOpen}
        initialDate={newModalPrefill.date}
        initialTime={newModalPrefill.time}
        onClose={() => setNewModalOpen(false)}
        onAddLead={handleCreateLead}
      />
    </div>
  );
}
