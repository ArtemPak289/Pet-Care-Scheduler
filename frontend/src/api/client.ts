import type {
  ApiErrorBody,
  Appointment,
  AppointmentCreatePayload,
  AppointmentScope,
  AppointmentStatus,
  AppointmentType,
  AppointmentUpdatePayload,
  DashboardReport,
  OverdueVetReport,
  PetCreatePayload,
  PetDetail,
  PetSummary,
  PetUpdatePayload,
  UpcomingReport,
} from '../types';

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let body: ApiErrorBody | null = null;
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      body = null;
    }
    throw new ApiError(
      response.status,
      body?.message ?? `Request failed (${response.status})`,
      body?.fieldErrors ?? {},
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  getDashboard(): Promise<DashboardReport> {
    return request<DashboardReport>('/reports/dashboard');
  },

  getUpcomingReport(days: number): Promise<UpcomingReport> {
    return request<UpcomingReport>(`/reports/upcoming?days=${encodeURIComponent(days)}`);
  },

  getOverdueVetReport(months: number): Promise<OverdueVetReport> {
    return request<OverdueVetReport>(`/reports/overdue-vet?months=${encodeURIComponent(months)}`);
  },

  listPets(params?: { search?: string; species?: string }): Promise<PetSummary[]> {
    const query = new URLSearchParams();
    if (params?.search?.trim()) query.set('search', params.search.trim());
    if (params?.species && params.species !== 'all') query.set('species', params.species);
    const qs = query.toString();
    return request<PetSummary[]>(`/pets${qs ? `?${qs}` : ''}`);
  },

  getPet(id: string): Promise<PetDetail> {
    return request<PetDetail>(`/pets/${encodeURIComponent(id)}`);
  },

  createPet(payload: PetCreatePayload): Promise<PetDetail> {
    return request<PetDetail>('/pets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updatePet(id: string, payload: PetUpdatePayload): Promise<PetDetail> {
    return request<PetDetail>(`/pets/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deletePet(id: string): Promise<void> {
    return request<void>(`/pets/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  listAppointments(params?: {
    petId?: string;
    scope?: AppointmentScope;
    type?: AppointmentType | '';
    status?: AppointmentStatus | '';
  }): Promise<Appointment[]> {
    const query = new URLSearchParams();
    if (params?.petId) query.set('petId', params.petId);
    if (params?.scope) query.set('scope', params.scope);
    if (params?.type) query.set('type', params.type);
    if (params?.status) query.set('status', params.status);
    const qs = query.toString();
    return request<Appointment[]>(`/appointments${qs ? `?${qs}` : ''}`);
  },

  scheduleAppointment(petId: string, payload: AppointmentCreatePayload): Promise<Appointment> {
    return request<Appointment>(`/pets/${encodeURIComponent(petId)}/appointments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateAppointment(id: number, payload: AppointmentUpdatePayload): Promise<Appointment> {
    return request<Appointment>(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  updateAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
    return request<Appointment>(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  deleteAppointment(id: number): Promise<void> {
    return request<void>(`/appointments/${id}`, {
      method: 'DELETE',
    });
  },

  async downloadJsonBackup(): Promise<void> {
    const response = await fetch('/api/v1/export/json');
    if (!response.ok) {
      throw new ApiError(response.status, 'Failed to generate JSON backup');
    }
    const blob = await response.blob();
    const disposition = response.headers.get('Content-Disposition') ?? '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1] ?? 'petcare-backup.json';

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },
};
