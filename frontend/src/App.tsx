import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from './api/client';
import { AppointmentFormModal } from './components/AppointmentFormModal';
import { CommandPalette } from './components/CommandPalette';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PetDetailDrawer } from './components/PetDetailDrawer';
import { PetFormModal } from './components/PetFormModal';
import { ToastContainer } from './components/ToastContainer';
import { TopNav } from './components/TopNav';
import { DashboardPage } from './pages/DashboardPage';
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
import { savePetPortraitKey } from './utils/petPhotos';

const PetsPage = lazy(() =>
  import('./pages/PetsPage').then(module => ({ default: module.PetsPage })),
);

const AppointmentsPage = lazy(() =>
  import('./pages/AppointmentsPage').then(module => ({ default: module.AppointmentsPage })),
);

const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then(module => ({ default: module.ReportsPage })),
);

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [commandOpen, setCommandOpen] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [allPets, setAllPets] = useState<PetSummary[]>([]);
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

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
          : 'Unable to reach the care service. Check your connection and retry.';
      setGlobalError(msg);
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const filteredPets = useMemo(() => {
    const query = petSearch.trim().toLowerCase();
    return allPets.filter(pet =>
      (petSpeciesFilter === 'all' || pet.species === petSpeciesFilter) &&
      (!query || [pet.id, pet.name, pet.ownerName, pet.species, pet.breed]
        .some(field => field?.toLowerCase().includes(query))),
    );
  }, [allPets, petSearch, petSpeciesFilter]);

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
      await Promise.all([
        loadCoreData(),
        activeNav === 'appointments' && loadAppointments(),
        activeNav === 'reports' && loadReports(),
      ]);
      if (keepPetId) {
        try {
          const detail = await api.getPet(keepPetId);
          setSelectedPet(detail);
        } catch {
          setSelectedPet(null);
        }
      }
    },
    [activeNav, loadCoreData, loadAppointments, loadReports],
  );

  useEffect(() => {
    void loadCoreData();
  }, [loadCoreData]);

  useEffect(() => {
    if (activeNav === 'appointments') void loadAppointments();
  }, [activeNav, loadAppointments]);

  useEffect(() => {
    if (activeNav === 'reports') void loadReports();
  }, [activeNav, loadReports]);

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

  const handleCreatePet = async (payload: PetCreatePayload, portraitKey?: string) => {
    const created = await api.createPet(payload);
    if (portraitKey) savePetPortraitKey(created.id, portraitKey);
    pushToast('success', `${created.name} (${created.id}) joined Paws & Whiskers.`);
    await refreshAllViews();
  };

  const handleUpdatePet = async (id: string, payload: PetUpdatePayload, portraitKey?: string) => {
    if (portraitKey) savePetPortraitKey(id, portraitKey);
    const updated = await api.updatePet(id, payload);
    pushToast('success', `Saved changes for ${updated.name}.`);
    await refreshAllViews(selectedPet?.id === id ? id : undefined);
  };

  const handleCreateAppointment = async (petId: string, payload: AppointmentCreatePayload) => {
    const created = await api.scheduleAppointment(petId, payload);
    pushToast('success', `${created.typeLabel} booked for ${created.petName}.`);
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
        pushToast('success', `Removed ${confirmTarget.pet.name} and associated visits.`);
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
    <MotionConfig reducedMotion="user">
      <div className="paper-grain min-h-screen">
        <TopNav
          active={activeNav}
          overdueCount={dashboard?.overdueVetCount ?? 0}
          onSelect={setActiveNav}
          onOpenCommand={() => setCommandOpen(true)}
          onRegisterPet={openRegisterPet}
          onScheduleAppointment={() => openScheduleAppointment()}
        />

        <main className="relative z-10 mx-auto max-w-[1320px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          {globalError ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e9c8ba] bg-[#fdf1ec] px-5 py-3.5 text-sm text-[#8e3315]">
              <span>{globalError}</span>
              <button
                type="button"
                onClick={() => void refreshAllViews()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d9aa96] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#8e3315] hover:bg-[#fae9e2]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : null}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeNav}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeNav === 'dashboard' ? (
                <DashboardPage
                  dashboard={dashboard}
                  pets={allPets}
                  loading={loadingDashboard}
                  onNavigate={setActiveNav}
                  onOpenPet={(petId) => void openPetDetail(petId)}
                  onRegisterPet={openRegisterPet}
                  onScheduleAppointment={(petId, type) => openScheduleAppointment(petId, type)}
                  onQuickComplete={(appt) => void handleStatusChange(appt, 'COMPLETED')}
                />
              ) : null}

              <Suspense fallback={<p role="status" className="py-12 text-center">Loading care records…</p>}>
                {activeNav === 'pets' ? (
                  <PetsPage
                    pets={filteredPets}
                    allSpecies={allSpecies}
                    search={petSearch}
                    speciesFilter={petSpeciesFilter}
                    loading={loadingDashboard && !dashboard}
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
                    totalPets={allPets.length}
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
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="no-print mx-auto mt-12 flex max-w-[1320px] flex-wrap items-center justify-between gap-2 border-t border-black/6 px-4 py-6 text-xs text-[#8c8479] sm:px-6 lg:px-8">
          <span>Paws &amp; Whiskers · Care Studio</span>
          <span>Tip: Press ⌘K to jump straight to any pet or action</span>
        </footer>

        <CommandPalette
          open={commandOpen}
          pets={allPets}
          onClose={() => setCommandOpen(false)}
          onNavigate={setActiveNav}
          onOpenPet={(petId) => void openPetDetail(petId)}
          onRegisterPet={openRegisterPet}
          onScheduleAppointment={(petId) => openScheduleAppointment(petId)}
        />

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
          title={
            confirmTarget?.kind === 'pet'
              ? `Remove ${confirmTarget.pet.name}?`
              : 'Delete appointment?'
          }
          description={
            confirmTarget?.kind === 'pet'
              ? `This will permanently remove ${confirmTarget.pet.name} (${confirmTarget.pet.id}) and all ${confirmTarget.pet.appointments.length} associated visits.`
              : 'This appointment record will be permanently deleted.'
          }
          confirmLabel={confirmTarget?.kind === 'pet' ? 'Remove Pet' : 'Delete Visit'}
          busy={confirmBusy}
          onCancel={() => setConfirmTarget(null)}
          onConfirm={() => void handleConfirmDelete()}
        />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}
