import { Menu, PawPrint, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from './api/client';
import { AppointmentFormModal } from './components/AppointmentFormModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PetDetailDrawer } from './components/PetDetailDrawer';
import { PetFormModal } from './components/PetFormModal';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { DashboardPage } from './pages/DashboardPage';
import { PetsPage } from './pages/PetsPage';
import { ReportsPage } from './pages/ReportsPage';
import type {
  Appointment,
  AppointmentCreatePayload,
  AppointmentScope,
  AppointmentStatus,
  AppointmentType,
  AppointmentUpdatePayload,
  DashboardReport,
  NavSection,
  OverdueVetReport,
  PetCreatePayload,
  PetDetail,
  PetSummary,
  PetUpdatePayload,
  ToastMessage,
  UpcomingReport,
} from './types';

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [allPets, setAllPets] = useState<PetSummary[]>([]);
  const [filteredPets, setFilteredPets] = useState<PetSummary[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [upcomingReport, setUpcomingReport] = useState<UpcomingReport | null>(null);
  const [overdueReport, setOverdueReport] = useState<OverdueVetReport | null>(null);

  const [petSearch, setPetSearch] = useState('');
  const [petSpeciesFilter, setPetSpeciesFilter] = useState('all');

  const [apptScope, setApptScope] = useState<AppointmentScope>('upcoming');
  const [apptPetFilter, setApptPetFilter] = useState('');
  const [apptTypeFilter, setApptTypeFilter] = useState<AppointmentType | ''>('');
  const [apptStatusFilter, setApptStatusFilter] = useState<AppointmentStatus | ''>('');

  const [reportWindowDays, setReportWindowDays] = useState(7);
  const [reportThresholdMonths, setReportThresholdMonths] = useState(6);

  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [loadingPets, setLoadingPets] = useState(false);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const [selectedPet, setSelectedPet] = useState<PetDetail | null>(null);
  const [loadingPetDetail, setLoadingPetDetail] = useState(false);

  const [petModalOpen, setPetModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<PetDetail | null>(null);

  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState<Appointment | null>(null);
  const [defaultApptPetId, setDefaultApptPetId] = useState<string | undefined>(undefined);
  const [defaultApptType, setDefaultApptType] = useState<AppointmentType | undefined>(undefined);

  const [confirmTarget, setConfirmTarget] = useState<
    | { kind: 'pet'; pet: PetDetail }
    | { kind: 'appointment'; appointment: Appointment }
    | null
  >(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(1);

  const pushToast = useCallback((kind: ToastMessage['kind'], message: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadCoreData = useCallback(async () => {
    setLoadingDashboard(true);
    setGlobalError(null);
    try {
      const [dash, petsList] = await Promise.all([api.getDashboard(), api.listPets()]);
      setDashboard(dash);
      setAllPets(petsList);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to reach the PetCare backend API on localhost:8080.';
      setGlobalError(msg);
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const loadFilteredPets = useCallback(async () => {
    setLoadingPets(true);
    try {
      const list = await api.listPets({ search: petSearch, species: petSpeciesFilter });
      setFilteredPets(list);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to load pets.');
    } finally {
      setLoadingPets(false);
    }
  }, [petSearch, petSpeciesFilter, pushToast]);

  const loadAppointments = useCallback(async () => {
    setLoadingAppointments(true);
    try {
      const list = await api.listAppointments({
        scope: apptScope,
        petId: apptPetFilter || undefined,
        type: apptTypeFilter,
        status: apptStatusFilter,
      });
      setAppointments(list);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to load appointments.');
    } finally {
      setLoadingAppointments(false);
    }
  }, [apptScope, apptPetFilter, apptTypeFilter, apptStatusFilter, pushToast]);

  const loadReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const [upcoming, overdue] = await Promise.all([
        api.getUpcomingReport(reportWindowDays),
        api.getOverdueVetReport(reportThresholdMonths),
      ]);
      setUpcomingReport(upcoming);
      setOverdueReport(overdue);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to load reports.');
    } finally {
      setLoadingReports(false);
    }
  }, [reportWindowDays, reportThresholdMonths, pushToast]);

  const refreshAllViews = useCallback(
    async (keepPetId?: string) => {
      await Promise.all([loadCoreData(), loadFilteredPets(), loadAppointments(), loadReports()]);
      if (keepPetId) {
        try {
          const detail = await api.getPet(keepPetId);
          setSelectedPet(detail);
        } catch {
          setSelectedPet(null);
        }
      }
    },
    [loadCoreData, loadFilteredPets, loadAppointments, loadReports],
  );

  useEffect(() => {
    void loadCoreData();
  }, [loadCoreData]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFilteredPets();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadFilteredPets]);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const allSpecies = useMemo(() => {
    const unique = new Set<string>(allPets.map((pet) => pet.species));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [allPets]);

  const openPetDetail = async (petId: string) => {
    setLoadingPetDetail(true);
    try {
      const detail = await api.getPet(petId);
      setSelectedPet(detail);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not load pet profile.');
    } finally {
      setLoadingPetDetail(false);
    }
  };

  const openRegisterPet = () => {
    setEditingPet(null);
    setPetModalOpen(true);
  };

  const openEditPet = (pet: PetDetail) => {
    setEditingPet(pet);
    setPetModalOpen(true);
  };

  const openScheduleAppointment = (petId?: string, type?: AppointmentType) => {
    setEditingAppt(null);
    setDefaultApptPetId(petId);
    setDefaultApptType(type);
    setApptModalOpen(true);
  };

  const openEditAppointment = (appointment: Appointment) => {
    setEditingAppt(appointment);
    setDefaultApptPetId(appointment.petId);
    setDefaultApptType(appointment.type);
    setApptModalOpen(true);
  };

  const handleCreatePet = async (payload: PetCreatePayload) => {
    const created = await api.createPet(payload);
    pushToast('success', `${created.name} (${created.id}) registered successfully.`);
    await refreshAllViews();
  };

  const handleUpdatePet = async (id: string, payload: PetUpdatePayload) => {
    const updated = await api.updatePet(id, payload);
    pushToast('success', `Updated ${updated.name}'s profile.`);
    await refreshAllViews(selectedPet?.id === id ? id : undefined);
  };

  const handleCreateAppointment = async (petId: string, payload: AppointmentCreatePayload) => {
    const created = await api.scheduleAppointment(petId, payload);
    pushToast('success', `${created.typeLabel} scheduled for ${created.petName}.`);
    await refreshAllViews(selectedPet?.id === petId ? petId : undefined);
  };

  const handleUpdateAppointment = async (id: number, payload: AppointmentUpdatePayload) => {
    const updated = await api.updateAppointment(id, payload);
    pushToast('success', `Appointment updated for ${updated.petName}.`);
    await refreshAllViews(selectedPet?.id);
  };

  const handleStatusChange = async (appointment: Appointment, status: AppointmentStatus) => {
    try {
      await api.updateAppointmentStatus(appointment.id, status);
      pushToast('success', `Marked ${appointment.petName}'s visit as ${status.toLowerCase()}.`);
      await refreshAllViews(selectedPet?.id);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setConfirmBusy(true);
    try {
      if (confirmTarget.kind === 'pet') {
        await api.deletePet(confirmTarget.pet.id);
        pushToast('success', `Removed ${confirmTarget.pet.name} and its appointments.`);
        setSelectedPet(null);
        await refreshAllViews();
      } else {
        await api.deleteAppointment(confirmTarget.appointment.id);
        pushToast('success', 'Appointment deleted.');
        await refreshAllViews(selectedPet?.id);
      }
      setConfirmTarget(null);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleExportJson = async () => {
    setExporting(true);
    try {
      await api.downloadJsonBackup();
      pushToast('success', 'JSON backup downloaded.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to export backup.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f5f0]">
      <Sidebar
        active={activeNav}
        overdueCount={dashboard?.overdueVetCount ?? 0}
        mobileOpen={mobileMenuOpen}
        onSelect={setActiveNav}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onRegisterPet={openRegisterPet}
        onScheduleAppointment={() => openScheduleAppointment()}
      />

      <div className="lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-[#e6e3d8] bg-[#f6f5f0]/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-[#172624] hover:bg-[#e8e5da]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <PawPrint className="h-5 w-5 text-teal-700" />
            <span className="font-display text-sm font-extrabold text-[#132c29]">
              Paws &amp; Whiskers
            </span>
          </div>
          <div className="w-9" />
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {globalError ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
              <span>{globalError}</span>
              <button
                type="button"
                onClick={() => void refreshAllViews()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : null}

          {activeNav === 'dashboard' ? (
            <DashboardPage
              dashboard={dashboard}
              loading={loadingDashboard}
              onNavigate={setActiveNav}
              onOpenPet={(petId) => void openPetDetail(petId)}
              onRegisterPet={openRegisterPet}
              onScheduleAppointment={(petId, type) => openScheduleAppointment(petId, type)}
            />
          ) : null}

          {activeNav === 'pets' ? (
            <PetsPage
              pets={filteredPets}
              allSpecies={allSpecies}
              search={petSearch}
              speciesFilter={petSpeciesFilter}
              loading={loadingPets}
              onSearchChange={setPetSearch}
              onSpeciesFilterChange={setPetSpeciesFilter}
              onOpenPet={(petId) => void openPetDetail(petId)}
              onRegisterPet={openRegisterPet}
            />
          ) : null}

          {activeNav === 'appointments' ? (
            <AppointmentsPage
              appointments={appointments}
              pets={allPets}
              scope={apptScope}
              petFilter={apptPetFilter}
              typeFilter={apptTypeFilter}
              statusFilter={apptStatusFilter}
              loading={loadingAppointments}
              onScopeChange={setApptScope}
              onPetFilterChange={setApptPetFilter}
              onTypeFilterChange={setApptTypeFilter}
              onStatusFilterChange={setApptStatusFilter}
              onSchedule={() => openScheduleAppointment()}
              onOpenPet={(petId) => void openPetDetail(petId)}
              onEdit={openEditAppointment}
              onDelete={(appointment) => setConfirmTarget({ kind: 'appointment', appointment })}
              onChangeStatus={(appt, status) => void handleStatusChange(appt, status)}
            />
          ) : null}

          {activeNav === 'reports' ? (
            <ReportsPage
              upcomingReport={upcomingReport}
              overdueReport={overdueReport}
              windowDays={reportWindowDays}
              thresholdMonths={reportThresholdMonths}
              loading={loadingReports}
              exporting={exporting}
              onWindowDaysChange={setReportWindowDays}
              onThresholdMonthsChange={setReportThresholdMonths}
              onOpenPet={(petId) => void openPetDetail(petId)}
              onBookVetVisit={(petId) => openScheduleAppointment(petId, 'VET_VISIT')}
              onExportJson={() => void handleExportJson()}
            />
          ) : null}
        </main>
      </div>

      <PetDetailDrawer
        pet={selectedPet}
        loading={loadingPetDetail}
        onClose={() => {
          setSelectedPet(null);
          setLoadingPetDetail(false);
        }}
        onEditPet={openEditPet}
        onDeletePet={(pet) => setConfirmTarget({ kind: 'pet', pet })}
        onScheduleForPet={(petId) => openScheduleAppointment(petId)}
        onEditAppointment={openEditAppointment}
        onDeleteAppointment={(appointment) => setConfirmTarget({ kind: 'appointment', appointment })}
        onChangeAppointmentStatus={(appt, status) => void handleStatusChange(appt, status)}
      />

      <PetFormModal
        open={petModalOpen}
        editingPet={editingPet}
        onClose={() => setPetModalOpen(false)}
        onCreate={handleCreatePet}
        onUpdate={handleUpdatePet}
      />

      <AppointmentFormModal
        open={apptModalOpen}
        pets={allPets}
        editingAppointment={editingAppt}
        defaultPetId={defaultApptPetId}
        defaultType={defaultApptType}
        onClose={() => setApptModalOpen(false)}
        onCreate={handleCreateAppointment}
        onUpdate={handleUpdateAppointment}
      />

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.kind === 'pet' ? `Delete ${confirmTarget.pet.name}?` : 'Delete Appointment?'}
        description={
          confirmTarget?.kind === 'pet'
            ? `This will permanently remove ${confirmTarget.pet.name} (${confirmTarget.pet.id}) and all ${confirmTarget.pet.appointments.length} associated appointments.`
            : 'This appointment record will be permanently deleted.'
        }
        confirmLabel={confirmTarget?.kind === 'pet' ? 'Delete Pet' : 'Delete Appointment'}
        busy={confirmBusy}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
