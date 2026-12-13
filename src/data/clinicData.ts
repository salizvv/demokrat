export type ServiceCategory =
  | 'popular'
  | 'all'
  | 'surgery'
  | 'therapy'
  | 'ortho'
  | 'orthopedics'
  | 'xray'
  | 'narcosis';

export interface ClinicService {
  id: string;
  cat: Exclude<ServiceCategory, 'popular' | 'all'>;
  catLabel: string;
  sub: string;
  name: string;
  price: string;
  popular: boolean;
}

export interface DoctorProfile {
  id: string;
  name: string;
  role: string;
  shortRole?: string;
  bio: string;
  secondaryBio?: string;
  mobileBio: string;
  imageUrl: string;
  imageAlt: string;
  isFounder?: boolean;
  isSelectableInAdmin?: boolean;
}

export interface ClinicPhoto {
  id: string;
  url: string;
  alt: string;
  caption: string;
}

export type { LeadStatus, PatientLead } from '../shared/leads';

export const CLINIC_INFO = {
  name: 'Demokrat',
  address: 'Проспект Абая 103',
  fullAddress: 'Тараз, проспект Абая 103',
  hours: 'Пн–Сб 09:00–22:00',
  fullHours: 'Пн–Сб с 09:00 до 22:00 (Вс — выходной)',
  phoneDisplay: '+7 (778) 008-77-76',
  phoneHref: 'tel:+77780087776',
  whatsappUrl:
    'https://api.whatsapp.com/send/?phone=77780087774&text&type=phone_number&app_absent=0',
  instagramUrl: 'https://www.instagram.com/demokrat_taraz/',
  map2GisUrl:
    'https://2gis.kz/taraz/search/%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82%20%D0%B0%D0%B1%D0%B0%D1%8F%20103/firm/70000001092044976/71.384246%2C42.905201?m=71.384439%2C42.905129%2F21',
  logoUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrCbTGCp55FXWmUb3KBEhTI8hydY2XzCRrS6gT0Lo2to_AiF_cPlhcra6Hx9QyXlFNgwnjqv8sU_IZGXw4qCAVkybjYB000D_r7JnVlyVYrABBAwJx6jFk107xqKMsFwtlBFRAdDLvydjNkQQwA7wtL1unbXvYWLM8_v3y994h0U009YFPsKKicjf_ZgKvBAXtbRjD8RVz6GKnOPwGEe_G4vXCnIFPVlPiXFuEc2epJI5fsWStWeSeYlLRdJ',
  heroImageUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrABE1LQFMMa3jDgQ7LqmhCxSR5dXw4M4MhJ-7ofNunv96D2ZIc9s4nBEtZ4mu2EHVHWaNE3ibCIzgyw_F33FN_y3uz0lAAOoTVoaMN9L_kQjxZKA-GGNImVzBNRW9Wtg0qe50g-6IQJU5xr0QCBchqXeBKgmxKLKlryCKcAnCz2ZuM5otKqYshAtbdN8s8mEduOfoX-tWMSQA8wXmL15bm5lq-oXb4jUtdiTcnDT6bs1tVyswplIJ4xClyn',
  aboutBuildingUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrCxZnVGRVroHvfRAcs8Mv4x93PGlg1lSiLqYeAmZIe5VZ1aKtJNouP1sB7_tX-UDMf902H4dgu6aRzVlCarrN29I1dZoXR99haMHjXsSwkZu2-SaYId4CKxOW7eOEZDcwiMJcrT3BnA0DgRk20s9VxPjw6Z-uVsnhcnuv13VrJSBZ02jvT-jQg44shOR_QkIW4hjTzk3JvOftKUttCHwuPCNiRz6rPDq4Y6nCiX7Sbt6tJj8_q5o_t247wp',
  vacancyPosterUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrA_-BTUKhn4bvK8UuRQps35zsY_4ArMFHFc4ldEIiCdk03cKsS9acNV0RCAk6sBDeS-qGBs2pu3vkijHR9nkXDJaIzxd1FrjCEanxoM3f-G3mmL5s3MmE7P3W0-6kO6WfbRjI9CIwyUQdw-UCQZiOFs-MLGaCgxbMp5NC41d8Xg6AlMXUvA4Lazg3VG_VLEm_GmxNKMwUWBLU2rTg3sl12b4O5vQ2bXVVaScdDGj-NppI5nA10fb6WFiI61',
};

export const CATEGORY_TABS: Array<{ id: ServiceCategory; label: string; mobileLabel?: string }> = [
  { id: 'popular', label: 'Популярное' },
  { id: 'surgery', label: 'Хирургия' },
  { id: 'therapy', label: 'Терапия' },
  { id: 'ortho', label: 'Ортодонтия' },
  { id: 'orthopedics', label: 'Ортопедия' },
  { id: 'xray', label: 'Рентгенография', mobileLabel: 'Рентген' },
  { id: 'narcosis', label: 'Наркоз' },
];

export const SERVICES_DATA: ClinicService[] = [
  // Хирургия
  { id: 'surg-1', cat: 'surgery', catLabel: 'Хирургия', sub: 'Базовая хирургия', name: 'Консультация хирурга', price: '2 000 ₸', popular: true },
  { id: 'surg-2', cat: 'surgery', catLabel: 'Хирургия', sub: 'Базовая хирургия', name: 'Анестезия инъекционная', price: '2 000 ₸', popular: false },
  { id: 'surg-3', cat: 'surgery', catLabel: 'Хирургия', sub: 'Базовая хирургия', name: 'Анестезия аппликационная', price: '2 000 ₸', popular: false },
  { id: 'surg-4', cat: 'surgery', catLabel: 'Хирургия', sub: 'Базовая хирургия', name: 'Наложение шва', price: '6 000 ₸', popular: false },
  { id: 'surg-5', cat: 'surgery', catLabel: 'Хирургия', sub: 'Базовая хирургия', name: 'Кюретаж лунки', price: '5 000 ₸', popular: false },
  { id: 'surg-6', cat: 'surgery', catLabel: 'Хирургия', sub: 'Базовая хирургия', name: 'Перевязки, снятие швов', price: '3 000 ₸', popular: false },
  { id: 'surg-7', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Вскрытие абсцесса', price: '16 000 ₸', popular: true },
  { id: 'surg-8', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Удаление зуба мудрости', price: '25 000 ₸', popular: false },
  { id: 'surg-9', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Иссечение «капюшона» при перикоронарите', price: '20 000 ₸', popular: false },
  { id: 'surg-10', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Периостотомия (операция)', price: '25 000 ₸', popular: false },
  { id: 'surg-11', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Удаление экзостозов (шипы)', price: '25 000 ₸', popular: false },
  { id: 'surg-12', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Кортикотомия (операция)', price: '35 000 ₸', popular: false },
  { id: 'surg-13', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Резекция верхушки корня (1 зуб) (апикальная хирургия)', price: '65 000 ₸', popular: false },
  { id: 'surg-14', cat: 'surgery', catLabel: 'Хирургия', sub: 'Амбулаторные операции', name: 'Резекция верхушек корней двух рядом стоящих зубов (апикальная хирургия)', price: '90 000 ₸', popular: false },
  { id: 'surg-15', cat: 'surgery', catLabel: 'Хирургия', sub: 'Имплантация и регенерация', name: 'Имплантация Osstem под ключ', price: '140 000 ₸', popular: false },
  { id: 'surg-16', cat: 'surgery', catLabel: 'Хирургия', sub: 'Имплантация и регенерация', name: 'Использование тромбоцитарной массы путем забора собственной крови и центрифугирования при удалениях и имплантациях', price: '20 000 ₸', popular: false },

  // Терапия
  { id: 'ther-1', cat: 'therapy', catLabel: 'Терапия', sub: 'Гигиена и профилактика', name: 'Профессиональная гигиена AirFlow Pro', price: '15 000 ₸', popular: false },
  { id: 'ther-2', cat: 'therapy', catLabel: 'Терапия', sub: 'Лечение зубов', name: 'Лечение кариеса с реставрацией', price: '18 000 ₸', popular: false },
  { id: 'ther-3', cat: 'therapy', catLabel: 'Терапия', sub: 'Лечение зубов', name: 'Лечение каналов под микроскопом', price: '35 000 ₸', popular: false },
  { id: 'ther-4', cat: 'therapy', catLabel: 'Терапия', sub: 'Эстетика', name: 'Художественная реставрация переднего зуба', price: '28 000 ₸', popular: false },

  // Ортодонтия
  { id: 'orth-1', cat: 'ortho', catLabel: 'Ортодонтия', sub: 'Исправление прикуса', name: 'Консультация ортодонта с 3D-планированием', price: '3 000 ₸', popular: false },
  { id: 'orth-2', cat: 'ortho', catLabel: 'Ортодонтия', sub: 'Брекет-системы', name: 'Металлическая брекет-система (1 челюсть)', price: '160 000 ₸', popular: false },
  { id: 'orth-3', cat: 'ortho', catLabel: 'Ортодонтия', sub: 'Брекет-системы', name: 'Керамическая брекет-система (1 челюсть)', price: '230 000 ₸', popular: false },
  { id: 'orth-4', cat: 'ortho', catLabel: 'Ортодонтия', sub: 'Ретенция', name: 'Съёмный ретейнер / каппа', price: '25 000 ₸', popular: false },

  // Ортопедия
  { id: 'ortp-1', cat: 'orthopedics', catLabel: 'Ортопедия', sub: 'Консультация', name: 'Первичная консультация ортопеда', price: '0 ₸', popular: false },
  { id: 'ortp-2', cat: 'orthopedics', catLabel: 'Ортопедия', sub: 'Протезирование', name: 'Коронка из диоксида циркония', price: '85 000 ₸', popular: false },
  { id: 'ortp-3', cat: 'orthopedics', catLabel: 'Ортопедия', sub: 'Протезирование', name: 'Металлокерамическая коронка', price: '45 000 ₸', popular: false },
  { id: 'ortp-4', cat: 'orthopedics', catLabel: 'Ортопедия', sub: 'Виниры', name: 'Керамический винир E-max', price: '120 000 ₸', popular: false },

  // Рентгенография
  { id: 'xray-1', cat: 'xray', catLabel: 'Рентгенография', sub: 'Диагностика', name: 'Прицельный снимок', price: '0 ₸', popular: true },
  { id: 'xray-2', cat: 'xray', catLabel: 'Рентгенография', sub: 'Диагностика', name: 'Панорамный снимок', price: '4 000 ₸', popular: true },
  { id: 'xray-3', cat: 'xray', catLabel: 'Рентгенография', sub: 'Диагностика', name: '3Д снимок', price: '12 000 ₸', popular: true },

  // Наркоз
  { id: 'narc-1', cat: 'narcosis', catLabel: 'Наркоз', sub: 'Севоран', name: 'Консультация анестезиолога', price: '0 ₸', popular: true },
  { id: 'narc-2', cat: 'narcosis', catLabel: 'Наркоз', sub: 'Севоран', name: 'Наркоз Севоран (1 час)', price: '45 000 ₸', popular: true },
  { id: 'narc-3', cat: 'narcosis', catLabel: 'Наркоз', sub: 'Севоран', name: 'Наркоз Севоран (2 час)', price: '40 000 ₸', popular: false },
  { id: 'narc-4', cat: 'narcosis', catLabel: 'Наркоз', sub: 'Севоран', name: 'Наркоз Севоран (3 час)', price: '35 000 ₸', popular: false },
];

export const DOCTORS_DATA: DoctorProfile[] = [
  {
    id: 'musaev',
    name: 'Мусаев Фаиль Абдуллаевич',
    role: 'Основатель и руководитель клиники · Врач-анестезиолог',
    shortRole: 'Руководитель клиники · Анестезиолог',
    bio: 'Более 10 лет Фаиль Абдуллаевич работал анестезиологом в частной клинике, отвечая за безопасность и комфорт пациентов. В 2024 году он открыл собственную стоматологическую клинику Demokrat - пространство, где современные технологии и внимательное отношение к пациенту стали главным стандартом.',
    secondaryBio: 'Здесь наши пациенты чувствуют себя спокойно и уверенно, зная, что их здоровье в надёжных руках.',
    mobileBio: 'Более 10 лет опыта в анестезиологии. Основал клинику Demokrat в 2024 году с фокусом на безопасность и комфорт пациентов.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAYy2ryR1vv7A1Nc3zjSOYUVmQKGNkKXzc6CGW8Yn5ejoi1FrjHeC5NS8O1hEE6IyovpkVAMUdWfmmNbLgReblRPHjUCX4t_DmxHmtdmp7yIAv1z91T792X5LgUdk6p8Wj0gCr5_7i6w_60-Y1Pk9fN_Xrq_HzBI35YtJVwiiYzEAT-MQa8nXqKM-7QaA0nLHa1RcSu6vBE8D3BoZcJvIPhVJZdCAW16UKuCQegRGd2VzlLFCx-nWod3gar',
    imageAlt: 'Мусаев Фаиль Абдуллаевич — руководитель клиники Demokrat, врач-анестезиолог',
    isFounder: true,
    isSelectableInAdmin: false,
  },
  {
    id: 'kamalov',
    name: 'Камалов Темирлан Ахадович',
    role: 'Хирург-имплантолог',
    shortRole: 'Хирург',
    bio: 'Атравматичное удаление зубов, костная пластика и имплантация по 3D-навигационным шаблонам.',
    mobileBio: 'Имплантация по 3D-шаблонам и удаление зубов.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAWpBiCwaCPK83uWxeBtfEKwayDrKHe2h7zGKGXMLLjf7LsXLEyIadKt2lpp3TvFWKaOMbWW91_zWpLjyxUJTfCN7qTUtoODrAmp6SEp4io6zrRDxuormM_D8r14P6dGkyU4RZKVzosIobOfvN8LzrT0esXECD7ekEqmGAA-DO7IRmVM-vnGXyvF9dnHMHRkXxIqCMNjBgGuH7P7N3Icjx8IjgBOeOnv60MZzkvegetajVi3VtSSVCL9nQO',
    imageAlt: 'Камалов Темирлан Ахадович — хирург-имплантолог',
    isSelectableInAdmin: true,
  },
  {
    id: 'eshmatov',
    name: 'Эшматов Музафар Чамшедович',
    role: 'Стоматолог-ортопед',
    shortRole: 'Ортопед',
    bio: 'Эстетическое протезирование, циркониевые коронки, виниры и восстановление на имплантатах.',
    mobileBio: 'Циркониевые коронки, виниры и протезирование.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDhbapSiSmKoH8Vj_m2g1yAOqZ9i1qzH4jyrPGpuNWEdWbObqIGLDp2PVAu4cJeBBEar9G8PjqJQIQ1xHg2O26z9HaGMlvu5uWetAGgevXYl05wUhuz-UaLJ3hxUEIEeLJ7JkxA6I0Vdf059d4orIZwGxGqc6t58sTna5OUdZkLeE2VquHcXdmZHws-49su3yWehLvfJGphHfcaCPLLOJESapiY_3x85zAUBHzMs4jlzX6pra31Ocoa7qHg',
    imageAlt: 'Эшматов Музафар Чамшедович — стоматолог-ортопед',
    isSelectableInAdmin: true,
  },
  {
    id: 'sultanova',
    name: 'Султанова Афина Тимуровна',
    role: 'Стоматолог-терапевт',
    shortRole: 'Терапевт',
    bio: 'Бережное лечение кариеса и корневых каналов, художественная реставрация и профгигиена.',
    mobileBio: 'Лечение кариеса, каналов и профгигиена.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAwfW6Ax9BMzxBmAcn_prVzItfccYK4el67PFXGv6nb8fN8SvwWtUoYWXr0BJH2lrKA-YclDaRsqqdO_0dyRp3zaaxDK99XK6o1KDx3zTzLRM4--ZFCUJcvczfk1IIKica3q4DyU57fMzgZVtMrKnLHB93FCyE0TuRjwjqPApxV56WCwuXuBr4ShMETYMiQuQMhFbr-kzkY2i6x_WuVO8YiCZueAqGhtLtD4oZ4X8P868lsxJxQLVzHR2c',
    imageAlt: 'Султанова Афина Тимуровна — стоматолог-терапевт',
    isSelectableInAdmin: true,
  },
];

export const CLINIC_GALLERY: ClinicPhoto[] = [
  {
    id: 'facade',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCH0HAyprzuzQIF7YoodfQkQQPnZ7XvHrEhvH701LEvvmz3MfKuS2IUgqhS53dR4uekDeSdpMoA1MK6ghDia-R1fc-rdW7HbW1PaSrx45M_pf2Cq6Um_k8JdcJLyiptII2oqJwx2DqMTbUkJ-KHedP-SvoV5jCfzmOs5RWtDAa-70f0TbFePKLH_RXWndYXrA5hjVWABXHlb7TtO5NRFMOsSFMEN_JAMUqym4u3GR_FjytkWc_CXtxIHTk6',
    alt: 'Фасад клиники Demokrat в Таразе',
    caption: 'Фасад клиники Demokrat',
  },
  {
    id: 'cabinet',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCtmZS--2Rg0IrnQBv6cP_C55lCiZV-lh0g8EYiEtoJWUm2IX5F4jeqc5kubHlNV6PZ2k-4kLBQjqNpxsm62P0r0inedwtjCFKxtMUo7V-Jt2hbUfIX8FZXqQddae-m2NXEiJ3OxtGhcKPaWEnfAmRSXBMMFmGE5gM3UyGUtliktuMVQ0iD6Ff15lkkAir8MF56RleGxbMTvldbwDkAEOixjt2acnIHIOpREuiRL6TepTwF_FZXOC7WSqBq',
    alt: 'Стоматологический кабинет с современным креслом',
    caption: 'Стоматологический кабинет',
  },
  {
    id: 'sterilization',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCWcthL7_g-DuYnkcOY_EOrhcDzt66U3M6_60ViDMH6xZ_NMxBLProuN-EcNmEWknA6iXXQ6-26mgNGGtN1f6ubXhqyBhU65-bHZYgjjqxYPpErObTsUnL0BjDz9Aw_pPB8w_Itw6d_y2n571hUFsNYmtKAWgOsFdZbEfuAYnIxwgMGUw637EJsqEc9qFnlR20UBUaFCN3qT9xCCJHMLelUl1C2seGDwam2YHa8H4IH59Vx4WnAfybv99bv',
    alt: 'Кабинет и зона стерилизации инструментов',
    caption: 'Зона стерилизации',
  },
  {
    id: 'megagen',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrAvK5ftJIgijL_qUYjNyBQcCxvCuIgxdo7saUz2hzxHbef8uGto0LlR1EIb1FV4KCLbCXTENnrHAJ78ZThlnshEXBQ0iKpqPM1r0H-PXYziKsEM5ofId2JTkYsw0eorkq4DvkWJs3AsY7yC6YgbNW2JqRv-xC88pIyhIN5pxRr-egDQItz2WAKouzYaYTszHKMQIS6FrvOTb5Q8Pai90dbR04t5GwGW4m2IDni-lPVUBrejAEOW-o0Tkb-Y',
    alt: 'Стоматологическая установка MegaGen и светильник',
    caption: 'Установка MegaGen',
  },
  {
    id: 'room',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrABE1LQFMMa3jDgQ7LqmhCxSR5dXw4M4MhJ-7ofNunv96D2ZIc9s4nBEtZ4mu2EHVHWaNE3ibCIzgyw_F33FN_y3uz0lAAOoTVoaMN9L_kQjxZKA-GGNImVzBNRW9Wtg0qe50g-6IQJU5xr0QCBchqXeBKgmxKLKlryCKcAnCz2ZuM5otKqYshAtbdN8s8mEduOfoX-tWMSQA8wXmL15bm5lq-oXb4jUtdiTcnDT6bs1tVyswplIJ4xClyn',
    alt: 'Светлый лечебный кабинет клиники Demokrat',
    caption: 'Лечебный кабинет',
  },
  {
    id: 'chair',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBYj4v8k10laihf5KTLziqJ2q6Q4ZPEbqjCygrpaQRLOLtM6YJFXaSYbUy20Gzchzdnv30cllOTAXDbS3QpKsZLh7FkIQ0OSYeLZnqIwkiMpZjHABz2D6lKYNjh2C7Nc73j6-piyEDqEsnO7xVSR6ZeeoziKEgHFbwqYDC8lw6qY43nGMOJDzCde8l8RT5l8RugAw2XYi7oNQRv7BR82fks_Key-ixjMWu2t7vgjUhsioimRy1MwAEGLtQ',
    alt: 'Эргономичное кресло пациента и рабочее место врача',
    caption: 'Кресло пациента',
  },
];

export const ADMIN_DOCTORS = [
  {
    value: 'Камалов Темирлан Ахадович',
    filterLabel: 'Камалов Т. А. (Хирург)',
    modalLabel: 'Камалов Темирлан Ахадович (Хирург)',
  },
  {
    value: 'Эшматов Музафар Чамшедович',
    filterLabel: 'Эшматов М. Ч. (Ортопед)',
    modalLabel: 'Эшматов Музафар Чамшедович (Ортопед)',
  },
  {
    value: 'Султанова Афина Тимуровна',
    filterLabel: 'Султанова А. Т. (Терапевт)',
    modalLabel: 'Султанова Афина Тимуровна (Терапевт)',
  },
];
