import { useEffect } from 'react';
import { CLINIC_INFO } from '../data/clinicData';
import { SmartImage } from './SmartImage';

interface VacanciesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VacanciesModal({ isOpen, onClose }: VacanciesModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-end md:items-center justify-center p-gutter-sm md:p-gutter-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vacancies-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant w-full max-w-3xl p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm md:gap-gutter-md shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-sm uppercase text-light-secondary">
              Карьера в клинике
            </span>
            <h2 id="vacancies-modal-title" className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
              Открытые вакансии Demokrat
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть вакансии"
            className="w-10 h-10 rounded-md bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Vacancy Tab */}
        <div className="flex flex-wrap items-center gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm" role="tablist" aria-label="Список вакансий">
          <button
            type="button"
            role="tab"
            aria-selected="true"
            className="inline-flex items-center gap-2 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-body text-label-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Администратор</span>
            <span className="font-mono text-label-sm tabular-nums opacity-90">· 250 000 ₸</span>
          </button>
        </div>

        {/* Vacancy Detail */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-lg items-start">
          <div className="md:col-span-5 rounded-lg overflow-hidden border border-light-outline-variant/60 bg-light-surface-container-low">
            <SmartImage
              src={CLINIC_INFO.vacancyPosterUrl}
              alt="Требуется администратор в стоматологическую клинику Demokrat — заработная плата 250 000 ₸"
              className="w-full h-48 md:h-auto md:aspect-[3/4] object-cover"
              fallbackIcon="work"
              fallbackLabel="Вакансия: Администратор"
            />
          </div>

          <div className="md:col-span-7 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h3 className="font-headline text-title-md md:text-title-lg text-light-on-surface">
                Администратор стоматологической клиники
              </h3>
              <p className="font-body text-title-md text-light-secondary tabular-nums">
                Заработная плата — 250 000 ₸
              </p>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Мы находимся в поиске ответственного, коммуникабельного и доброжелательного администратора. Если вы умеете находить общий язык с людьми, любите порядок и хотите работать в современной стоматологической клинике — будем рады знакомству!
            </p>

            <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-light-on-surface">Что предлагаем?</span>
              <ul className="flex flex-col gap-1.5 font-body text-body-md text-light-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="tabular-nums">Заработная плата — 250 000 ₸</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Работа в профессиональной команде</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Комфортная рабочая атмосфера</span>
                </li>
              </ul>
              <p className="font-body text-label-sm text-light-on-surface-variant pt-1">
                Подробности и условия работы обсудим на собеседовании.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-1">
              <a
                href={CLINIC_INFO.map2GisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-body text-body-md text-light-secondary hover:underline"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  location_on
                </span>
                <span>Адрес: проспект Абая, 103</span>
              </a>
              <a
                href={CLINIC_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chat
                </span>
                <span>Откликнуться в WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
