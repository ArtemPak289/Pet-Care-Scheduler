export type AppointmentType =
  | 'VET_VISIT'
  | 'VACCINATION'
  | 'GROOMING'
  | 'DENTAL'
  | 'CHECKUP'
  | 'OTHER';

export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export type AppointmentScope = 'all' | 'upcoming' | 'past';

export type NavSection = 'dashboard' | 'pets' | 'appointments' | 'reports';

export interface PetSummary {
  id: string;
  name: string;
  species: string;
  breed: string | null;
  age: number;
  ownerName: string;
  contactInfo: string;
  registrationDate: string;
  notes: string | null;
  appointmentCount: number;
  nextAppointmentDateTime: string | null;
  nextAppointmentType: AppointmentType | null;
  lastVetVisitDateTime: string | null;
  overdueForVet: boolean;
}

export interface Appointment {
  id: number;
  petId: string;
  petName: string;
  petSpecies: string;
  type: AppointmentType;
  typeLabel: string;
  status: AppointmentStatus;
  statusLabel: string;
  dateTime: string;
  notes: string | null;
}

export interface PetDetail {
  id: string;
  name: string;
  species: string;
  breed: string | null;
  age: number;
  ownerName: string;
  contactInfo: string;
  registrationDate: string;
  notes: string | null;
  lastVetVisitDateTime: string | null;
  overdueForVet: boolean;
  appointments: Appointment[];
}

export interface PetCreatePayload {
  id?: string;
  name: string;
  species: string;
  breed?: string;
  age: number;
  ownerName: string;
  contactInfo: string;
  registrationDate?: string;
  notes?: string;
}

export interface PetUpdatePayload {
  name: string;
  species: string;
  breed?: string;
  age: number;
  ownerName: string;
  contactInfo: string;
  registrationDate: string;
  notes?: string;
}

export interface AppointmentCreatePayload {
  type: AppointmentType;
  dateTime: string;
  notes?: string;
  status?: AppointmentStatus;
}

export interface AppointmentUpdatePayload {
  type: AppointmentType;
  dateTime: string;
  notes?: string;
  status: AppointmentStatus;
}

export interface SpeciesCountItem {
  species: string;
  count: number;
}

export interface OverdueVetPetItem {
  petId: string;
  petName: string;
  species: string;
  breed: string | null;
  ownerName: string;
  contactInfo: string;
  lastVetVisitDateTime: string | null;
  daysSinceLastVetVisit: number | null;
  nextScheduledVetVisitDateTime: string | null;
}

export interface UpcomingReport {
  windowDays: number;
  generatedAt: string;
  totalCount: number;
  items: Appointment[];
}

export interface OverdueVetReport {
  thresholdMonths: number;
  generatedAt: string;
  totalCount: number;
  items: OverdueVetPetItem[];
}

export interface DashboardReport {
  totalPets: number;
  upcomingNext7DaysCount: number;
  overdueVetCount: number;
  completedThisMonthCount: number;
  totalAppointmentsCount: number;
  speciesBreakdown: SpeciesCountItem[];
  upcomingAppointments: Appointment[];
  overduePets: OverdueVetPetItem[];
}

export interface ApiErrorBody {
  timestamp?: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface ToastMessage {
  id: number;
  kind: 'success' | 'error' | 'info';
  message: string;
}
