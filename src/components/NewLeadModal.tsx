import { FormEvent, useEffect, useState } from 'react';
import { ADMIN_DOCTORS } from '../data/clinicData';
import { LeadStatus, TIME_SLOTS } from '../shared/leads';

export interface NewLeadPayload {
  name: string;
  phone: string;
  service: string;
  doctor: string;
  appointmentDate: string;
  appointmentTime: string;
  status: LeadStatus;
}

interface NewLeadModalProps {
  isOpen: boolean;
  initialDate?: string;
  initialTime?: string;
  onClose: () => void;
  onAddLead: (payload: NewLeadPayload) => Promise<void> | void;
}

export function NewLeadModal({
  isOpen,
  initialDate = '',
  initialTime = '',
  onClose,
  onAddLead,
}: NewLeadModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [doctor, setDoctor] = useState('Султанова Афина Тимуровна');
  const [appointmentDate, setAppointmentDate] = useState(initialDate);
  const [appointmentTime, setAppointmentTime] = useState(initialTime);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAppointmentDate(initialDate);
      setAppointmentTime(initialTime);
    }
  }, [isOpen, initialDate, initialTime]);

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
    if (!name.trim() || !phone.trim() || !service.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAddLead({
        name: name.trim(),
        phone: phone.trim(),
        service: service.trim(),
        doctor,
        appointmentDate,
        appointmentTime,
        status: appointmentDate ? 'booked' : 'new',
      });
      setName('');
      setPhone('');
      setService('');
      setDoctor('Султанова Афина Тимуровна');
      setAppointmentDate('');
      setAppointmentTime('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-lead-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="new-lead-title" className="font-headline text-headline-md text-light-on-surface">
            Добавить заявку
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-10 h-10 rounded-md bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <label htmlFor="new-name" className="font-body text-label-sm text-light-on-surface-variant">
              ФИО пациента
            </label>
            <input
              id="new-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ФИО пациента"
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="new-phone" className="font-body text-label-sm text-light-on-surface-variant">
              Телефон
            </label>
            <input
              id="new-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+7 (778) ___-__-__"
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="new-service" className="font-body text-label-sm text-light-on-surface-variant">
              Услуга
            </label>
            <input
              id="new-service"
              type="text"
              required
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="Например, Гигиена AirFlow"
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="new-doctor" className="font-body text-label-sm text-light-on-surface-variant">
              Врач
            </label>
            <select
              id="new-doctor"
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              {ADMIN_DOCTORS.map((doc) => (
                <option key={doc.value} value={doc.value}>
                  {doc.modalLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <label htmlFor="new-date" className="font-body text-label-sm text-light-on-surface-variant">
                Дата приёма
              </label>
              <input
                id="new-date"
                type="date"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="new-time" className="font-body text-label-sm text-light-on-surface-variant">
                Время приёма
              </label>
              <select
                id="new-time"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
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

          <button
            type="submit"
            disabled={submitting}
            className="mt-gutter-xs w-full py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-body text-label-lg transition-colors cursor-pointer"
          >
            {submitting ? 'Сохранение...' : appointmentDate ? 'Записать на выбранный день' : 'Создать заявку'}
          </button>
        </form>
      </div>
    </div>
  );
}
