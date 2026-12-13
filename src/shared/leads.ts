export type LeadStatus = 'new' | 'progress' | 'booked' | 'completed' | 'cancelled';

export interface PatientLead {
  id: number;
  name: string;
  phone: string;
  rawPhone: string;
  service: string;
  doctor: string;
  created: string;
  status: LeadStatus;
  appointmentDate: string; // YYYY-MM-DD or ''
  appointmentTime: string; // HH:MM or ''
  slot: string;
  note: string;
}

export const ALLOWED_LEAD_STATUSES: ReadonlySet<LeadStatus> = new Set([
  'new',
  'progress',
  'booked',
  'completed',
  'cancelled',
]);

export const TIME_SLOTS: string[] = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:00',
  '21:30',
];

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetIsoDate(daysOffset: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + daysOffset);
  return toIsoDate(d);
}

const SHORT_MONTHS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const SHORT_WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function formatSlotLabel(appointmentDate: string, appointmentTime: string, baseDate: Date = new Date()): string {
  if (!appointmentDate) {
    return appointmentTime ? appointmentTime : 'Уточняется';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(appointmentDate);
  if (!match) {
    return appointmentTime ? `${appointmentDate}, ${appointmentTime}` : appointmentDate;
  }

  const todayIso = toIsoDate(baseDate);
  const tomorrowIso = getOffsetIsoDate(1, baseDate);
  const yesterdayIso = getOffsetIsoDate(-1, baseDate);

  let datePart: string;
  if (appointmentDate === todayIso) {
    datePart = 'Сегодня';
  } else if (appointmentDate === tomorrowIso) {
    datePart = 'Завтра';
  } else if (appointmentDate === yesterdayIso) {
    datePart = 'Вчера';
  } else {
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    const dt = new Date(year, monthIndex, day);
    const weekday = SHORT_WEEKDAYS[dt.getDay()];
    const monthName = SHORT_MONTHS[monthIndex] ?? '';
    datePart = `${weekday}, ${day} ${monthName}`;
  }

  return appointmentTime ? `${datePart}, ${appointmentTime}` : datePart;
}

export function createInitialLeads(baseDate: Date = new Date()): PatientLead[] {
  const today = getOffsetIsoDate(0, baseDate);
  const yesterday = getOffsetIsoDate(-1, baseDate);
  const inTwoDays = getOffsetIsoDate(2, baseDate);
  const inThreeDays = getOffsetIsoDate(3, baseDate);

  const seed: Array<Omit<PatientLead, 'slot'>> = [
    {
      id: 1,
      name: 'Айгерим Нурланова',
      phone: '+7 (778) 412-90-34',
      rawPhone: '77784129034',
      service: 'Профессиональная гигиена AirFlow Pro',
      doctor: 'Султанова Афина Тимуровна',
      created: '10 мин назад',
      status: 'new',
      appointmentDate: today,
      appointmentTime: '16:30',
      note: 'Просит подобрать окно после 16:00',
    },
    {
      id: 2,
      name: 'Ерлан Серикбаев',
      phone: '+7 (701) 589-12-08',
      rawPhone: '77015891208',
      service: 'Имплантация Osstem под ключ',
      doctor: 'Камалов Темирлан Ахадович',
      created: '25 мин назад',
      status: 'new',
      appointmentDate: inTwoDays,
      appointmentTime: '11:00',
      note: 'Есть панорамный снимок на руках',
    },
    {
      id: 3,
      name: 'Мадина Жаксылыкова',
      phone: '+7 (707) 334-71-90',
      rawPhone: '77073347190',
      service: 'Коронка из диоксида циркония',
      doctor: 'Эшматов Музафар Чамшедович',
      created: '42 мин назад',
      status: 'new',
      appointmentDate: inThreeDays,
      appointmentTime: '14:00',
      note: '',
    },
    {
      id: 4,
      name: 'Дамир Касымов',
      phone: '+7 (778) 910-44-15',
      rawPhone: '77789104415',
      service: 'Лечение кариеса с реставрацией',
      doctor: 'Султанова Афина Тимуровна',
      created: '1 ч назад',
      status: 'progress',
      appointmentDate: '',
      appointmentTime: '',
      note: 'Не взял трубку, перезвонить в 14:00',
    },
    {
      id: 5,
      name: 'Асель Токтарова',
      phone: '+7 (705) 620-33-81',
      rawPhone: '77056203381',
      service: 'Первичная консультация',
      doctor: 'Эшматов Музафар Чамшедович',
      created: '2 ч назад',
      status: 'booked',
      appointmentDate: today,
      appointmentTime: '15:00',
      note: 'Подтверждена по WhatsApp',
    },
    {
      id: 6,
      name: 'Руслан Алиев',
      phone: '+7 (771) 204-88-19',
      rawPhone: '77712048819',
      service: 'Удаление зуба мудрости',
      doctor: 'Камалов Темирлан Ахадович',
      created: '3 ч назад',
      status: 'booked',
      appointmentDate: today,
      appointmentTime: '18:00',
      note: '',
    },
    {
      id: 7,
      name: 'Жанна Бектурова',
      phone: '+7 (702) 845-19-60',
      rawPhone: '77028451960',
      service: 'Лечение каналов под микроскопом',
      doctor: 'Султанова Афина Тимуровна',
      created: '4 ч назад',
      status: 'progress',
      appointmentDate: inTwoDays,
      appointmentTime: '10:30',
      note: 'Согласует время с работой',
    },
    {
      id: 8,
      name: 'Тимур Оспанов',
      phone: '+7 (778) 115-67-02',
      rawPhone: '77781156702',
      service: 'Первичная консультация',
      doctor: 'Камалов Темирлан Ахадович',
      created: 'Вчера',
      status: 'completed',
      appointmentDate: yesterday,
      appointmentTime: '12:30',
      note: 'Приём завершён, составлен план лечения',
    },
  ];

  return seed.map((item) => ({
    ...item,
    slot: formatSlotLabel(item.appointmentDate, item.appointmentTime, baseDate),
  }));
}

export const INITIAL_LEADS: PatientLead[] = createInitialLeads();

export function inferDoctorForService(serviceName: string): string {
  const lower = serviceName.toLowerCase();
  if (
    lower.includes('камалов') ||
    lower.includes('хирург') ||
    lower.includes('имплант') ||
    lower.includes('удален') ||
    lower.includes('абсцесс')
  ) {
    return 'Камалов Темирлан Ахадович';
  }
  if (
    lower.includes('эшматов') ||
    lower.includes('ортопед') ||
    lower.includes('коронк') ||
    lower.includes('винир')
  ) {
    return 'Эшматов Музафар Чамшедович';
  }
  return 'Султанова Афина Тимуровна';
}
