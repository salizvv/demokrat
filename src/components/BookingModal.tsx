import { useEffect, useState, FormEvent } from 'react';
import { CLINIC_INFO } from '../data/clinicData';

interface BookingModalProps {
  isOpen: boolean;
  serviceName: string;
  onClose: () => void;
  onSubmitLead: (payload: { name: string; phone: string; service: string }) => Promise<void>;
}

export function BookingModal({ isOpen, serviceName, onClose, onSubmitLead }: BookingModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setSubmitting(false);
      setErrorMsg('');
    }
  }, [isOpen, serviceName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const digits = phone.replace(/\D/g, '');
    if (trimmedName.length < 2) {
      setErrorMsg('Пожалуйста, укажите ваше имя.');
      return;
    }
    if (digits.length < 10) {
      setErrorMsg('Введите корректный номер телефона.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await onSubmitLead({
        name: trimmedName,
        phone: phone.trim(),
        service: serviceName || 'Первичная консультация',
      });
      setName('');
      setPhone('');
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Не удалось отправить заявку. Позвоните нам или напишите в WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-end md:items-center justify-center p-gutter-sm md:p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h2 id="booking-modal-title" className="font-headline text-headline-md text-light-on-surface">
              Запись на приём
            </h2>
            <p className="font-body text-body-md text-light-secondary font-medium">
              {serviceName || 'Первичная консультация'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-10 h-10 rounded-md bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <div className="flex flex-col gap-1">
              <label htmlFor="patient-name" className="font-body text-label-lg text-light-on-surface">
                Ваше имя
              </label>
              <input
                id="patient-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например, Мария"
                className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="patient-phone" className="font-body text-label-lg text-light-on-surface">
                Телефон
              </label>
              <input
                id="patient-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (___) ___-__-__"
                className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2.5 font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>

            {errorMsg && (
              <p className="font-body text-body-md text-light-error" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-state-change cursor-pointer"
            >
              {submitting ? 'Отправка...' : 'Подтвердить запись'}
            </button>

            <a
              href={CLINIC_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 rounded-md bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-variant font-body text-label-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
                chat
              </span>
              <span>Или написать в WhatsApp</span>
            </a>
          </form>
        ) : (
          <div className="flex flex-col gap-gutter-sm py-gutter-xs">
            <div className="flex items-center gap-2 text-light-secondary">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                check_circle
              </span>
              <p className="font-body text-title-md">Заявка отправлена</p>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Администратор клиники Demokrat перезвонит в течение 10 минут для подтверждения удобного времени.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-gutter-sm w-full py-2.5 rounded-md bg-light-surface-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-high transition-colors cursor-pointer"
            >
              Готово
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
