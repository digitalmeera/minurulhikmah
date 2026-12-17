export interface SiteConfig {
  schoolName: string;
  schoolLocation: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  heroGreeting: string;
  heroHeadline: string;
  heroBadge: string;
  heroQuote: string;
  heroCtaText: string;
  heroImage: string;
  aboutBadge: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutFullHistory: string;
  aboutImage: string;
  npsn: string;
  accreditation: string;
  foundedYear: string;
  studentCount: string;
  footerAddress: string;
  footerPhone: string;
  footerEmail: string;
  footerMapLabel: string;
  footerMapLink: string;
  footerMapEmbedUrl: string;
  socialYoutube: string;
  socialFacebook: string;
  socialInstagram: string;
  socialWhatsapp: string;
  copyrightText: string;
}

export interface PillarItem {
  id: string;
  title: string;
  subtitle: string;
  icon: 'mosque' | 'book' | 'trophy' | 'lightbulb';
  accent: 'green' | 'gold';
}

export interface KepalaMadrasahData {
  name: string;
  nip: string;
  role: string;
  photoUrl: string;
  greetingTitle: string;
  greetingParagraphs: string[];
  education: string;
  experience: string;
  motto: string;
}

export interface VisiMisiData {
  visi: string;
  misi: string[];
  tujuan: string[];
  rctiValues: {
    code: string;
    title: string;
    description: string;
  }[];
}

export interface ProgramBelajarItem {
  id: string;
  title: string;
  category: string;
  schedule: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  isFeatured: boolean;
}

export interface PrestasiItem {
  id: string;
  title: string;
  studentOrTeam: string;
  level: 'Kecamatan' | 'Kabupaten' | 'Provinsi' | 'Nasional';
  rank: string;
  year: string;
  category: string;
  description: string;
  imageUrl: string;
}

export interface PpdbConfig {
  isOpen: boolean;
  yearLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  closedMessage: string;
  requirementsTitle: string;
  requirements: string[];
  stepsTitle: string;
  steps: string[];
  formTitle: string;
  formSubtitle: string;
  submitButtonText: string;
  successTitle: string;
  successMessage: string;
  showNickname: boolean;
  showPreviousSchool: boolean;
  showNotesField: boolean;
  notesLabel: string;
  showBrochure: boolean;
  brochureTitle: string;
  brochureDescription: string;
  brochureImageUrl: string;
  brochureDownloadUrl: string;
}

export interface EkstrakurikulerItem {
  id: string;
  name: string;
  category: string;
  coach: string;
  schedule: string;
  description: string;
  imageUrl: string;
}

export interface InfoAkademikItem {
  id: string;
  title: string;
  date: string;
  category: 'Kalender' | 'Pengumuman' | 'Tata Tertib' | 'Jadwal';
  summary: string;
  details: string;
}

export interface BeritaItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: string;
  author: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  isAgenda?: boolean;
  eventTime?: string;
  eventLocation?: string;
}

export interface FasilitasItem {
  id: string;
  name: string;
  category: string;
  capacity: string;
  condition: string;
  description: string;
  imageUrl: string;
}

export interface GuruStaffItem {
  id: string;
  name: string;
  role: string;
  nip: string;
  subject: string;
  category: 'Pimpinan' | 'Guru Kelas' | 'Guru Mapel' | 'Staff';
  education: string;
  photoUrl: string;
}

export interface GaleriItem {
  id: string;
  title: string;
  category: string;
  date: string;
  description: string;
  imageUrl: string;
}

export interface PpdbRegistration {
  id: string;
  registeredAt: string;
  fullName: string;
  nickname: string;
  gender: 'Laki-laki' | 'Perempuan';
  birthPlace: string;
  birthDate: string;
  nik: string;
  parentName: string;
  parentPhone: string;
  address: string;
  previousSchool: string;
  status: 'Menunggu' | 'Diterima' | 'Cadangan' | 'Ditolak';
  notes: string;
}

export interface CmsData {
  siteConfig: SiteConfig;
  pillars: PillarItem[];
  kepalaMadrasah: KepalaMadrasahData;
  visiMisi: VisiMisiData;
  programBelajar: ProgramBelajarItem[];
  ekstrakurikuler: EkstrakurikulerItem[];
  prestasi: PrestasiItem[];
  infoAkademik: InfoAkademikItem[];
  berita: BeritaItem[];
  fasilitas: FasilitasItem[];
  guruStaff: GuruStaffItem[];
  galeri: GaleriItem[];
  ppdbConfig: PpdbConfig;
  ppdbRegistrations: PpdbRegistration[];
}

export interface IntegrationSettings {
  isPreview: boolean;
  gasWebAppUrl: string;
}
