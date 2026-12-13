import { useEffect, useMemo, useState } from 'react';
import {
  CATEGORY_TABS,
  CLINIC_GALLERY,
  CLINIC_INFO,
  ClinicPhoto,
  DOCTORS_DATA,
  SERVICES_DATA,
  ServiceCategory,
} from '../data/clinicData';
import { BookingModal } from './BookingModal';
import { SmartImage } from './SmartImage';
import { SnowLayer } from './SnowLayer';
import { VacanciesModal } from './VacanciesModal';

interface ClinicLandingProps {
  onOpenAdmin: () => void;
  onCreateLead: (payload: { name: string; phone: string; service: string }) => Promise<void>;
}

function pluralDays(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} день`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} дня`;
  return `${n} дней`;
}

function getCountdown() {
  const now = new Date();
  let target = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
  if (now > target) {
    target = new Date(now.getFullYear() + 1, 11, 31, 23, 59, 59);
  }
  const diff = Math.max(0, target.getTime() - now.getTime());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function ClinicLanding({ onOpenAdmin, onCreateLead }: ClinicLandingProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingService, setBookingService] = useState<string | null>(null);
  const [vacanciesOpen, setVacanciesOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<ClinicPhoto | null>(null);
  const [countdown, setCountdown] = useState(getCountdown);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SERVICES_DATA.filter((item) => {
      if (q) {
        return `${item.name} ${item.sub} ${item.catLabel}`.toLowerCase().includes(q);
      }
      if (activeCategory === 'all') return true;
      if (activeCategory === 'popular') return item.popular;
      return item.cat === activeCategory;
    });
  }, [activeCategory, searchQuery]);

  const groupedServices = useMemo(() => {
    const groups: Array<{ title: string; items: typeof filteredServices }> = [];
    for (const item of filteredServices) {
      const title = `${item.catLabel} · ${item.sub}`;
      const existing = groups[groups.length - 1];
      if (existing && existing.title === title) {
        existing.items.push(item);
      } else {
        groups.push({ title, items: [item] });
      }
    }
    return groups;
  }, [filteredServices]);

  const founder = DOCTORS_DATA.find((d) => d.isFounder)!;
  const specialists = DOCTORS_DATA.filter((d) => !d.isFounder);

  return (
    <>
      <SnowLayer />

      <div className="min-h-screen flex flex-col">
        {/* Sticky Top Header (Desktop + Mobile responsive) */}
        <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant/50">
          {/* Desktop Header */}
          <div className="hidden md:flex max-w-[1200px] mx-auto px-page-margin h-20 items-center justify-between gap-gutter-lg">
            <a href="#top" className="flex items-center gap-gutter-sm shrink-0">
              <SmartImage
                src={CLINIC_INFO.logoUrl}
                alt="Логотип стоматологии Demokrat"
                className="w-10 h-10 rounded-md object-cover shrink-0"
                fallbackIcon="dentistry"
              />
              <span className="font-headline text-title-lg text-light-on-surface tracking-tight whitespace-nowrap shrink-0">
                Demokrat
              </span>
            </a>

            <nav aria-label="Основная навигация" className="flex items-center gap-6 lg:gap-gutter-xl">
              <a
                href="#prices"
                className="font-body text-label-lg text-light-on-surface hover:text-light-secondary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                Услуги и цены
              </a>
              <a
                href="#doctors"
                className="font-body text-label-lg text-light-on-surface-variant hover:text-light-secondary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                Врачи
              </a>
              <a
                href="#about"
                className="font-body text-label-lg text-light-on-surface-variant hover:text-light-secondary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                О клинике
              </a>
              <a
                href="#contacts"
                className="font-body text-label-lg text-light-on-surface-variant hover:text-light-secondary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                Контакты
              </a>
              <button
                type="button"
                onClick={() => setVacanciesOpen(true)}
                className="font-body text-label-lg text-light-secondary hover:text-light-on-surface transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
              >
                Вакансии
              </button>
            </nav>

            <div className="flex items-center gap-gutter-md shrink-0">
              <a
                href={CLINIC_INFO.phoneHref}
                className="hidden lg:inline font-body text-label-lg text-light-on-surface tabular-nums hover:text-light-secondary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                {CLINIC_INFO.phoneDisplay}
              </a>
              <button
                type="button"
                onClick={() => setBookingService('Первичная консультация')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Записаться на приём</span>
              </button>
            </div>
          </div>

          {/* Mobile Header */}
          <div className="flex md:hidden px-gutter-md h-16 items-center justify-between gap-gutter-sm">
            <a href="#top" className="flex items-center gap-gutter-sm shrink-0">
              <SmartImage
                src={CLINIC_INFO.logoUrl}
                alt="Логотип стоматологии Demokrat"
                className="w-9 h-9 rounded-md object-cover shrink-0"
                fallbackIcon="dentistry"
              />
              <span className="font-headline text-title-md text-light-on-surface whitespace-nowrap shrink-0">
                Demokrat
              </span>
            </a>

            <div className="flex items-center gap-gutter-xs shrink-0">
              <button
                type="button"
                onClick={() => setVacanciesOpen(true)}
                className="px-2.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary font-body text-label-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                Вакансии
              </button>
              <a
                href={CLINIC_INFO.phoneHref}
                aria-label="Позвонить в клинику"
                className="w-10 h-10 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-on-surface shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  call
                </span>
              </a>
              <button
                type="button"
                onClick={() => setBookingService('Первичная консультация')}
                className="px-3 py-2 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                Записаться
              </button>
            </div>
          </div>
        </header>

        <main id="top" className="flex-1 flex flex-col gap-section-sm md:gap-0 pb-section-sm md:pb-0">
          {/* Editorial Asymmetric Hero */}
          <section className="winter-frost">
            <div className="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin pt-gutter-lg md:py-section-lg">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-xl items-center">
                <div className="md:col-span-6 flex flex-col items-start gap-gutter-md md:gap-gutter-lg">
                  <div className="flex flex-wrap items-center gap-gutter-xs text-label-sm text-light-on-surface-variant">
                    <a
                      href={CLINIC_INFO.map2GisUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-body text-label-sm text-light-secondary hover:underline"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        location_on
                      </span>
                      <span>Проспект Абая 103</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-body text-label-sm text-light-on-surface-variant">
                      <span className="material-symbols-outlined text-[15px] text-light-secondary" aria-hidden="true">
                        ac_unit
                      </span>
                      <span>Зимний сезон</span>
                    </span>
                  </div>

                  <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                    Частная стоматология с понятными ценами
                  </h1>

                  <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                    Составляем детальный план лечения с фиксированной стоимостью до начала процедур. Вы сразу знаете итоговую сумму, сроки и гарантию - без скрытых доплат в кресле.
                  </p>

                  <div className="w-full md:w-auto flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-gutter-sm md:gap-gutter-md pt-gutter-xs">
                    <a
                      href="#prices"
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        receipt_long
                      </span>
                      <span>Изучить услуги и цены</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setBookingService('Бесплатная консультация и план лечения')}
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-light-surface-container-lowest text-light-secondary border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Бесплатная консультация</span>
                    </button>
                  </div>

                  {/* Trust Metrics (Desktop 3-col strip) */}
                  <div className="hidden md:grid grid-cols-3 gap-gutter-lg w-full pt-gutter-md border-t border-light-outline-variant/60">
                    <div className="flex flex-col gap-1">
                      <span className="font-headline text-headline-md text-light-on-surface tabular-nums">5.0 ★</span>
                      <span className="font-body text-body-md text-light-on-surface-variant">Рейтинг на 2GIS</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-headline text-headline-md text-light-on-surface tabular-nums">5 лет</span>
                      <span className="font-body text-body-md text-light-on-surface-variant">Гарантия на пломбы</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-headline text-headline-md text-light-on-surface tabular-nums">0%</span>
                      <span className="font-body text-body-md text-light-on-surface-variant">Рассрочка до 12 мес</span>
                    </div>
                  </div>
                </div>

                {/* Hero Media Card */}
                <div className="md:col-span-6">
                  <div className="relative rounded-lg overflow-hidden bg-light-surface-container-low border border-light-outline-variant/50">
                    <SmartImage
                      src={CLINIC_INFO.heroImageUrl}
                      alt="Интерьер современной стоматологической клиники Demokrat"
                      className="w-full h-48 md:h-[460px] object-cover"
                      fallbackIcon="local_hospital"
                      fallbackLabel="Интерьер клиники Demokrat"
                    />
                    <div className="p-gutter-md md:p-gutter-lg bg-light-surface-container-lowest border-t border-light-outline-variant/40 flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="hidden md:flex w-9 h-9 rounded-md bg-light-surface-variant text-light-secondary items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                            schedule
                          </span>
                        </span>
                        <div className="flex flex-col">
                          <span className="font-body text-label-lg text-light-on-surface tabular-nums">
                            Приём сегодня до 22:00
                          </span>
                          <span className="font-body text-label-sm md:text-body-md text-light-on-surface-variant">
                            Свободные окна на чистку и осмотр
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBookingService('Осмотр сегодня')}
                        className="px-gutter-md py-2 rounded-md bg-light-surface-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-high transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Выбрать время
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* December Promo Banner with Live Countdown */}
          <section id="promo" className="max-w-[1200px] mx-auto w-full px-gutter-md md:px-page-margin md:py-gutter-xl">
            <div className="rounded-lg bg-light-inverse-surface text-light-inverse-on-surface p-gutter-lg md:p-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-xl items-center">
              <div className="md:col-span-7 flex flex-col items-start gap-gutter-md">
                <div className="inline-flex items-center gap-gutter-xs text-light-inverse-primary">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    ac_unit
                  </span>
                  <span className="font-body text-label-sm uppercase">Акция · Весь декабрь</span>
                </div>

                <h2 className="font-headline text-headline-md md:text-headline-lg text-light-inverse-on-surface text-balance">
                  Профессиональная чистка зубов за 15 000 ₸
                </h2>

                <p className="font-body text-body-md md:text-body-lg text-light-inverse-on-surface/85 max-w-prose text-pretty">
                  Комплексная гигиена полости рта: ультразвуковое снятие камня, бережное удаление налёта и полировка эмали до естественного блеска.
                </p>

                <div className="flex flex-wrap items-baseline gap-gutter-sm md:gap-gutter-md pt-1">
                  <span className="font-headline text-headline-lg text-light-inverse-on-surface tabular-nums">
                    15 000 ₸
                  </span>
                  <span className="font-body text-title-md text-light-inverse-on-surface/60 line-through tabular-nums">
                    25 000 ₸
                  </span>
                  <span className="font-body text-label-sm text-light-inverse-primary tabular-nums">
                    · Выгода 10 000 ₸
                  </span>
                </div>
              </div>

              <div className="md:col-span-5 flex flex-col gap-gutter-md bg-light-surface-container-lowest/10 border border-light-inverse-on-surface/15 rounded-lg p-gutter-md md:p-gutter-lg">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-light-inverse-on-surface">
                    До конца акции осталось:
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
                    timer
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 md:gap-gutter-sm" role="timer" aria-live="polite">
                  <div className="rounded-md bg-light-inverse-surface border border-light-inverse-on-surface/15 py-2 md:py-2.5 px-1 md:px-2 flex flex-col items-center">
                    <span className="font-headline text-title-lg md:text-headline-md text-light-inverse-on-surface tabular-nums">
                      {countdown.days}
                    </span>
                    <span className="font-body text-label-sm text-light-inverse-on-surface/75">Дней</span>
                  </div>
                  <div className="rounded-md bg-light-inverse-surface border border-light-inverse-on-surface/15 py-2 md:py-2.5 px-1 md:px-2 flex flex-col items-center">
                    <span className="font-headline text-title-lg md:text-headline-md text-light-inverse-on-surface tabular-nums">
                      {String(countdown.hours).padStart(2, '0')}
                    </span>
                    <span className="font-body text-label-sm text-light-inverse-on-surface/75">Часов</span>
                  </div>
                  <div className="rounded-md bg-light-inverse-surface border border-light-inverse-on-surface/15 py-2 md:py-2.5 px-1 md:px-2 flex flex-col items-center">
                    <span className="font-headline text-title-lg md:text-headline-md text-light-inverse-on-surface tabular-nums">
                      {String(countdown.minutes).padStart(2, '0')}
                    </span>
                    <span className="font-body text-label-sm text-light-inverse-on-surface/75">Минут</span>
                  </div>
                  <div className="rounded-md bg-light-inverse-surface border border-light-inverse-on-surface/15 py-2 md:py-2.5 px-1 md:px-2 flex flex-col items-center">
                    <span className="font-headline text-title-lg md:text-headline-md text-light-inverse-on-surface tabular-nums">
                      {String(countdown.seconds).padStart(2, '0')}
                    </span>
                    <span className="font-body text-label-sm text-light-inverse-on-surface/75">Секунд</span>
                  </div>
                </div>

                <p className="font-body text-body-md text-light-inverse-on-surface/85 text-pretty">
                  У вас ещё есть{' '}
                  <span className="font-medium text-light-inverse-on-surface">
                    {pluralDays(countdown.days)}
                  </span>
                  , чтобы успеть по декабрьской цене.
                </p>

                <button
                  type="button"
                  onClick={() => setBookingService('Профессиональная чистка зубов (Акция 15 000 ₸)')}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    calendar_month
                  </span>
                  <span>Записаться по акции</span>
                </button>
              </div>
            </div>
          </section>

          {/* Services & Transparent Price Matrix */}
          <section id="prices" className="bg-light-surface-container-low border-y border-light-outline-variant/50 py-section-sm md:py-section-lg">
            <div className="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-md md:gap-gutter-xl">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-lg items-end">
                <div className="md:col-span-7 flex flex-col gap-1 md:gap-gutter-sm">
                  <span className="font-body text-label-sm uppercase text-light-secondary">
                    Прозрачный прайс-лист
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                    Услуги и точные цены
                  </h2>
                  <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                    В стоимость каждой услуги уже включены анестезия, коффердам, снимки и работа врача.
                  </p>
                </div>

                <div className="md:col-span-5">
                  <label htmlFor="service-search" className="sr-only">
                    Поиск услуги
                  </label>
                  <div className="relative">
                    <span
                      className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      id="service-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Найти услугу: кариес, чистка, имплант..."
                      className="w-full pl-11 pr-4 py-2.5 md:py-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Interactive Category Filter Tabs */}
              <div
                className="flex items-center md:flex-wrap gap-gutter-sm overflow-x-auto pb-1 md:pb-0"
                role="group"
                aria-label="Категории услуг"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id && !searchQuery.trim();
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory(tab.id);
                      }}
                      className={`shrink-0 px-gutter-md py-2 rounded-lg font-body text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      <span className="md:hidden">{tab.mobileLabel ?? tab.label}</span>
                      <span className="hidden md:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Price List */}
              {groupedServices.length === 0 ? (
                <div className="p-gutter-lg md:p-gutter-xl text-center bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 flex flex-col items-center gap-gutter-sm">
                  <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant">
                    По этому запросу услуги не найдены. Попробуйте другой запрос или позвоните нам — подскажем точную стоимость.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                    }}
                    className="px-gutter-md py-2 rounded-md bg-light-surface-container-low text-light-secondary font-body text-label-lg hover:bg-light-surface-variant transition-colors cursor-pointer"
                  >
                    Показать все услуги
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop Table Matrix */}
                  <div className="hidden md:block bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 divide-y divide-light-outline-variant/50 overflow-hidden">
                    {groupedServices.map((group) => (
                      <div key={group.title} className="divide-y divide-light-outline-variant/50">
                        <div className="px-gutter-lg py-2.5 bg-light-surface-container-low/70 font-body text-label-sm uppercase text-light-secondary">
                          {group.title}
                        </div>
                        {group.items.map((item) => (
                          <div
                            key={item.id}
                            className="grid grid-cols-12 items-center gap-gutter-md px-gutter-lg py-gutter-md hover:bg-light-surface-container-low/50 transition-colors duration-state-change"
                          >
                            <div className="col-span-7 flex flex-col gap-0.5">
                              <span className="font-body text-title-md text-light-on-surface">{item.name}</span>
                              <span className="font-body text-body-md text-light-on-surface-variant">
                                {item.catLabel}
                              </span>
                            </div>
                            <div className="col-span-3 text-right">
                              <span className="font-body text-title-md text-light-secondary tabular-nums">
                                {item.price}
                              </span>
                            </div>
                            <div className="col-span-2 flex justify-end">
                              <button
                                type="button"
                                onClick={() => setBookingService(item.name)}
                                className="px-gutter-md py-2 rounded-md bg-light-surface-container-low text-light-secondary hover:bg-light-primary hover:text-light-on-primary font-body text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                              >
                                Записаться
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Mobile Service Cards */}
                  <div className="flex md:hidden flex-col gap-gutter-sm">
                    {groupedServices.map((group) => (
                      <div key={group.title} className="flex flex-col gap-gutter-sm">
                        <div className="pt-2 pb-0.5 font-body text-label-sm uppercase text-light-secondary">
                          {group.title}
                        </div>
                        {group.items.map((item) => (
                          <div
                            key={item.id}
                            className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex items-center justify-between gap-gutter-sm"
                          >
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="font-body text-title-md text-light-on-surface">{item.name}</span>
                              <span className="font-body text-body-md text-light-secondary tabular-nums">
                                {item.price}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setBookingService(item.name)}
                              className="shrink-0 px-3 py-2 rounded-md bg-light-surface-container-low text-light-secondary hover:bg-light-primary hover:text-light-on-primary font-body text-label-lg cursor-pointer transition-colors"
                            >
                              Запись
                            </button>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeCategory !== 'all' && !searchQuery.trim() && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className="w-full md:w-auto px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-secondary border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="md:hidden">Показать весь прайс-лист</span>
                    <span className="hidden md:inline">Показать весь прайс-лист (все направления)</span>
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Doctors Trust Strip */}
          <section id="doctors" className="max-w-[1200px] mx-auto w-full px-gutter-md md:px-page-margin md:py-section-lg flex flex-col gap-gutter-md md:gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 md:gap-gutter-lg">
              <div className="flex flex-col gap-1 md:gap-gutter-sm">
                <span className="font-body text-label-sm uppercase text-light-secondary">Команда клиники</span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                  <span className="md:hidden">Врачи клиники</span>
                  <span className="hidden md:inline">Врачи, которые объясняют каждый шаг</span>
                </h2>
              </div>
              <p className="hidden md:block font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
                Узкая специализация каждого врача гарантирует точность диагностики и бережное лечение.
              </p>
            </div>

            {/* Founder Desktop Feature Card */}
            <article className="hidden md:grid bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 overflow-hidden grid-cols-12 items-stretch">
              <div className="col-span-4 bg-light-surface-container-low">
                <SmartImage
                  src={founder.imageUrl}
                  alt={founder.imageAlt}
                  className="w-full h-full aspect-[3/4] object-cover object-top"
                  fallbackIcon="person"
                  fallbackLabel={founder.name}
                />
              </div>
              <div className="col-span-8 p-gutter-xl flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex flex-col gap-1">
                    <span className="font-body text-label-sm uppercase text-light-secondary">{founder.role}</span>
                    <h3 className="font-headline text-headline-md text-light-on-surface">{founder.name}</h3>
                  </div>
                  <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">{founder.bio}</p>
                  {founder.secondaryBio && (
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {founder.secondaryBio}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => setBookingService(`Консультация: ${founder.name}`)}
                    className="px-gutter-lg py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
                  >
                    Записаться к врачу
                  </button>
                </div>
              </div>
            </article>

            {/* Desktop 3-Column Specialists Grid */}
            <div className="hidden md:grid grid-cols-3 gap-gutter-lg items-stretch">
              {specialists.map((doc) => (
                <article
                  key={doc.id}
                  className="h-full bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 overflow-hidden flex flex-col"
                >
                  <SmartImage
                    src={doc.imageUrl}
                    alt={doc.imageAlt}
                    className="w-full aspect-square object-cover object-top"
                    fallbackIcon="person"
                    fallbackLabel={doc.name}
                  />
                  <div className="p-gutter-lg flex flex-col justify-between flex-1 gap-gutter-md">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-body text-title-lg text-light-on-surface">{doc.name}</h3>
                      <p className="font-body text-label-lg text-light-secondary">{doc.role}</p>
                      <p className="font-body text-body-md text-light-on-surface-variant pt-gutter-xs">{doc.bio}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBookingService(`Консультация: ${doc.name}`)}
                      className="w-full py-2.5 rounded-md bg-light-surface-container-low text-light-on-surface font-body text-label-lg hover:bg-light-surface-variant transition-colors duration-state-change cursor-pointer"
                    >
                      Записаться к врачу
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Mobile Stacked Doctor Cards */}
            <div className="flex md:hidden flex-col gap-gutter-md">
              {DOCTORS_DATA.map((doc) => (
                <article
                  key={doc.id}
                  onClick={() => setBookingService(`Консультация: ${doc.name}`)}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-md flex items-start gap-gutter-md cursor-pointer active:bg-light-surface-container-low transition-colors"
                >
                  <SmartImage
                    src={doc.imageUrl}
                    alt={doc.imageAlt}
                    className="w-20 h-24 rounded-md object-cover object-top shrink-0"
                    fallbackIcon="person"
                  />
                  <div className="flex flex-col gap-1">
                    <h3 className="font-body text-title-md text-light-on-surface">{doc.name}</h3>
                    <p className="font-body text-label-sm text-light-secondary">{doc.shortRole ?? doc.role}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">{doc.mobileBio}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* About Clinic + Gallery */}
          <section id="about" className="max-w-[1200px] mx-auto w-full px-gutter-md md:px-page-margin md:pb-section-lg flex flex-col gap-gutter-md md:gap-gutter-xl">
            <div className="flex md:hidden flex-col gap-1">
              <span className="font-body text-label-sm uppercase text-light-secondary">О клинике</span>
              <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
                Добро пожаловать в Demokrat
              </h2>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 overflow-hidden md:p-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-0 md:gap-gutter-xl items-start">
              <div className="md:col-span-5 flex flex-col gap-gutter-md">
                <div className="md:rounded-lg overflow-hidden md:border md:border-light-outline-variant/50 bg-light-surface-container-low">
                  <SmartImage
                    src={CLINIC_INFO.aboutBuildingUrl}
                    alt="Здание стоматологической клиники Demokrat в Таразе"
                    className="w-full h-48 md:h-auto md:aspect-[4/3] object-cover"
                    fallbackIcon="apartment"
                    fallbackLabel="Здание клиники Demokrat"
                  />
                </div>
                <div className="hidden md:flex flex-col gap-1">
                  <span className="font-body text-label-sm uppercase text-light-secondary">Полный спектр услуг</span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Терапия, хирургия, ортопедия, имплантология, детская стоматология и ортодонтия. Мы работаем в команде, что позволяет справляться даже с тяжёлыми случаями и даёт наилучший результат.
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 p-gutter-md md:p-0 flex flex-col gap-gutter-md md:gap-gutter-lg">
                <div className="hidden md:flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm uppercase text-light-secondary">О клинике</span>
                  <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
                    Добро пожаловать в клинику Demokrat
                  </h2>
                </div>

                <p className="md:hidden font-body text-body-md text-light-on-surface-variant text-pretty">
                  У нас представлен весь спектр стоматологических услуг: терапия, хирургия, ортопедия, имплантология, детская стоматология, ортодонтия. Мы работаем в команде, что позволяет справляться даже с тяжёлыми случаями и даёт наилучший результат.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm md:gap-gutter-lg border-t md:border-t-0 border-light-outline-variant/50 pt-gutter-sm md:pt-0">
                  <div className="flex items-start gap-gutter-sm">
                    <span className="material-symbols-outlined text-[22px] text-light-secondary shrink-0 mt-0.5" aria-hidden="true">
                      credit_score
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="hidden md:block font-body text-title-md text-light-on-surface">
                        Все виды оплаты и рассрочка
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        <strong className="md:hidden text-light-on-surface">Все виды оплаты: </strong>
                        Принимаем любые банковские и кредитные карты. Можно оформить кредит на лечение под низкие проценты не выходя из стоматологии. Лечись сейчас — плати потом!
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-gutter-sm">
                    <span className="material-symbols-outlined text-[22px] text-light-secondary shrink-0 mt-0.5" aria-hidden="true">
                      medical_services
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="hidden md:block font-body text-title-md text-light-on-surface">
                        Личный врач и контроль
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        <strong className="md:hidden text-light-on-surface">Личный врач: </strong>
                        Сопровождение и контроль личного врача на всех этапах лечения. Объективная оценка результатов и забота о наших пациентах после лечения.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-gutter-sm">
                    <span className="material-symbols-outlined text-[22px] text-light-secondary shrink-0 mt-0.5" aria-hidden="true">
                      verified_user
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="hidden md:block font-body text-title-md text-light-on-surface">
                        Гарантия и забота
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        <strong className="md:hidden text-light-on-surface">Гарантия и честность: </strong>
                        Предоставляем гарантию на все выполненные работы. Каждый пациент получает у нас человеческое участие и профессиональное внимание!
                      </p>
                    </div>
                  </div>

                  <div className="hidden md:flex items-start gap-gutter-sm">
                    <span className="material-symbols-outlined text-[22px] text-light-secondary shrink-0 mt-0.5" aria-hidden="true">
                      sell
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-body text-title-md text-light-on-surface">Честная стоимость</h3>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        Мы не завышаем цены и не назначаем ненужные услуги. Поэтому лечиться у нас выгодно!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Clinic Photo Gallery */}
            <div className="flex flex-col gap-gutter-xs md:gap-gutter-md">
              <div className="flex items-end justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <span className="font-body text-label-sm uppercase text-light-secondary">Фото клиники</span>
                  <h3 className="hidden md:block font-headline text-headline-md text-light-on-surface">
                    Кабинеты и оборудование Demokrat
                  </h3>
                </div>
                <span className="hidden md:inline font-body text-body-md text-light-on-surface-variant">
                  {CLINIC_INFO.fullAddress}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter-xs md:gap-gutter-md">
                {CLINIC_GALLERY.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className="group rounded-md md:rounded-lg overflow-hidden border border-light-outline-variant/60 bg-light-surface-container-lowest cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary text-left"
                  >
                    <SmartImage
                      src={photo.url}
                      alt={photo.alt}
                      className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackIcon="photo_camera"
                      fallbackLabel={photo.caption}
                    />
                  </button>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* Footer / Contacts */}
        <footer id="contacts" className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md md:px-0 py-gutter-lg md:py-section-sm">
          <div className="max-w-[1200px] mx-auto md:px-page-margin flex flex-col gap-gutter-md md:gap-gutter-lg">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-lg items-start">
              {/* Col 1: Brand & Address */}
              <div className="md:col-span-4 flex flex-col gap-gutter-sm">
                <span className="font-body text-label-sm text-light-inverse-on-surface/85">
                  Данная клиника входит в сеть DEMOKRAT
                </span>
                <div className="flex items-center gap-gutter-sm">
                  <SmartImage
                    src={CLINIC_INFO.logoUrl}
                    alt="Логотип Demokrat"
                    className="w-10 h-10 rounded-md object-cover shrink-0"
                    fallbackIcon="dentistry"
                  />
                  <div className="flex flex-col">
                    <span className="font-headline text-title-lg">Demokrat</span>
                    <span className="font-body text-label-sm opacity-80">Клиника, доступная каждому</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 pt-1 font-body text-body-md">
                  <a
                    href={CLINIC_INFO.map2GisUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-light-primary transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                      location_on
                    </span>
                    <span>{CLINIC_INFO.fullAddress}</span>
                  </a>
                  <div className="inline-flex items-center gap-2 opacity-85">
                    <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                      schedule
                    </span>
                    <span className="tabular-nums">{CLINIC_INFO.fullHours}</span>
                  </div>
                  <a
                    href={CLINIC_INFO.phoneHref}
                    className="inline-flex items-center gap-2 opacity-85 hover:opacity-100 hover:text-light-primary transition-colors duration-state-change tabular-nums"
                  >
                    <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                      call
                    </span>
                    <span>{CLINIC_INFO.phoneDisplay}</span>
                  </a>
                </div>
              </div>

              {/* Col 2: Menu (Desktop) */}
              <div className="hidden md:flex md:col-span-2 flex-col gap-gutter-sm">
                <span className="font-body text-label-sm uppercase opacity-75">Меню</span>
                <nav aria-label="Меню в подвале" className="flex flex-col gap-1.5 font-body text-body-md">
                  <a href="#top" className="opacity-85 hover:opacity-100 hover:text-light-primary transition-colors duration-state-change">
                    Главная
                  </a>
                  <a href="#prices" className="opacity-85 hover:opacity-100 hover:text-light-primary transition-colors duration-state-change">
                    Услуги и цены
                  </a>
                  <a href="#doctors" className="opacity-85 hover:opacity-100 hover:text-light-primary transition-colors duration-state-change">
                    Специалисты
                  </a>
                  <a href="#about" className="opacity-85 hover:opacity-100 hover:text-light-primary transition-colors duration-state-change">
                    Информация
                  </a>
                  <a href="#contacts" className="opacity-85 hover:opacity-100 hover:text-light-primary transition-colors duration-state-change">
                    Контакты
                  </a>
                </nav>
              </div>

              {/* Col 3: Installment / Credit */}
              <div className="md:col-span-3 flex flex-col gap-gutter-xs md:gap-gutter-sm">
                <span className="font-body text-label-sm md:text-body-md opacity-80 md:opacity-100 text-pretty">
                  Возможна оплата в кредит или в рассрочку
                </span>
                <div className="flex flex-wrap items-center gap-gutter-xs md:gap-gutter-sm pt-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 md:px-3 py-1 md:py-1.5 rounded-md bg-light-surface-container-lowest text-light-on-surface font-body text-label-sm md:text-label-lg">
                    <span className="material-symbols-outlined text-[16px] text-light-secondary" aria-hidden="true">
                      account_balance_wallet
                    </span>
                    <span>Kaspi</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 md:px-3 py-1 md:py-1.5 rounded-md bg-light-surface-container-lowest text-light-on-surface font-body text-label-sm md:text-label-lg">
                    <span className="material-symbols-outlined text-[16px] text-light-secondary" aria-hidden="true">
                      credit_card
                    </span>
                    <span>Halyk</span>
                  </span>
                </div>
              </div>

              {/* Col 4: Socials & Actions */}
              <div className="md:col-span-3 flex flex-row flex-wrap md:flex-col items-center md:items-end gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs">
                  <a
                    href={CLINIC_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp клиники Demokrat"
                    className="w-9 h-9 rounded-md bg-light-surface-container-lowest/10 hover:bg-light-primary hover:text-light-on-primary flex items-center justify-center transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      chat
                    </span>
                  </a>
                  <a
                    href={CLINIC_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram клиники Demokrat"
                    className="inline-flex items-center gap-1.5 px-3 h-9 rounded-md bg-light-surface-container-lowest/10 hover:bg-light-primary hover:text-light-on-primary text-light-inverse-on-surface font-body text-label-lg transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      photo_camera
                    </span>
                    <span>Instagram</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingService('Запись к врачу')}
                  className="inline-flex items-center gap-2 px-gutter-md py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    calendar_month
                  </span>
                  <span>Записаться к врачу</span>
                </button>
                <a
                  href={CLINIC_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-light-inverse-on-surface hover:underline font-body text-label-lg"
                >
                  <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                    help
                  </span>
                  <span>Задать вопрос</span>
                </a>
              </div>
            </div>

            {/* Bottom Disclaimer & Copyright */}
            <div className="border-t border-light-inverse-on-surface/15 pt-gutter-sm md:pt-gutter-md flex flex-col md:items-center gap-1 md:text-center">
              <p className="font-body text-label-sm md:text-body-md uppercase opacity-75">
                Имеются противопоказания. Необходима консультация специалиста
              </p>
              <p
                onDoubleClick={onOpenAdmin}
                className="font-body text-label-sm opacity-65 select-none"
              >
                Demokrat © 2026 · Политика конфиденциальности
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/80 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption}
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-light-surface-container-lowest rounded-lg overflow-hidden max-w-3xl w-full border border-light-outline-variant shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SmartImage
              src={lightboxPhoto.url}
              alt={lightboxPhoto.alt}
              className="w-full max-h-[75vh] object-cover"
              fallbackIcon="photo_camera"
              fallbackLabel={lightboxPhoto.caption}
            />
            <div className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
              <span className="font-body text-title-md text-light-on-surface">{lightboxPhoto.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="px-gutter-md py-2 rounded-md bg-light-surface-container-low text-light-on-surface font-body text-label-lg hover:bg-light-surface-variant cursor-pointer"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      <BookingModal
        isOpen={bookingService !== null}
        serviceName={bookingService ?? ''}
        onClose={() => setBookingService(null)}
        onSubmitLead={onCreateLead}
      />

      <VacanciesModal isOpen={vacanciesOpen} onClose={() => setVacanciesOpen(false)} />
    </>
  );
}
