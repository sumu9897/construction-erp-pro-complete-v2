import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "./store";
import { setUser } from "./features/auth/authSlice";
import { useMeQuery } from "./features/api/api";
import { LoadingPanel } from "./components/ui/State";
import { AppLayout } from "./layouts/AppLayout";
import { ProjectLayout } from "./layouts/ProjectLayout";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { AccountSecurityPage } from "./pages/AccountSecurityPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ClientsPage } from "./pages/ClientsPage";
import { ClientWorkspacePage } from "./pages/ClientWorkspacePage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProjectOverviewPage } from "./pages/project/OverviewPage";
import { ActivitiesPage } from "./pages/project/ActivitiesPage";
import { WorkUpdatesPage } from "./pages/project/WorkUpdatesPage";
import { BoqPage } from "./pages/project/BoqPage";
import { MeasurementsPage } from "./pages/project/MeasurementsPage";
import { FloorCastingsPage } from "./pages/project/FloorCastingsPage";
import { MaterialsPage } from "./pages/project/MaterialsPage";
import { ExpensesPage } from "./pages/project/ExpensesPage";
import { BillsPage } from "./pages/project/BillsPage";
import { PaymentsPage } from "./pages/project/PaymentsPage";
import { ProjectReportsPage } from "./pages/project/ReportsPage";
import { TeamPage } from "./pages/project/TeamPage";
import {
  AdvancePage,
  RetentionPage,
} from "./pages/project/AdvanceRetentionPage";
import { LaborPage } from "./pages/project/LaborPage";
import { DocumentsPage } from "./pages/project/DocumentsPage";
import { FinanceRegistryPage } from "./pages/FinanceRegistryPage";
import { SupplyRegistryPage } from "./pages/SupplyRegistryPage";
import { AuditLogsPage } from "./pages/AuditLogsPage";
import { UsersPage } from "./pages/UsersPage";
import { SettingsPage } from "./pages/SettingsPage";
import { ReportsPage } from "./pages/ReportsPage";
import { PeopleRegistryPage } from "./pages/PeopleRegistryPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { DocumentsRegistryPage } from "./pages/DocumentsRegistryPage";
import { ContractPage } from "./pages/project/ContractPage";
import { WorkOrdersPage } from "./pages/WorkOrdersPage";
import { SubcontractorBillsPage } from "./pages/project/SubcontractorBillsPage";
function Protected({ children }: { children: React.ReactNode }) {
  const token = useSelector((s: RootState) => s.auth.accessToken);
  const dispatch = useDispatch();
  const me = useMeQuery(undefined, { skip: !token });
  useEffect(() => {
    if (me.data?.data) dispatch(setUser(me.data.data));
  }, [me.data, dispatch]);
  if (!token) return <Navigate to="/login" replace />;
  if (me.isLoading)
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <LoadingPanel label="Verifying secure session…" />
      </div>
    );
  if (me.isError) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/:id" element={<ClientWorkspacePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<ProjectOverviewPage />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="work-updates" element={<WorkUpdatesPage />} />
          <Route path="boq" element={<BoqPage />} />
          <Route path="measurements" element={<MeasurementsPage />} />
          <Route path="floor-castings" element={<FloorCastingsPage />} />
          <Route path="progress" element={<ProjectOverviewPage />} />
          <Route path="labor" element={<LaborPage />} />
          <Route
            path="subcontractor-bills"
            element={<SubcontractorBillsPage />}
          />
          <Route path="materials" element={<MaterialsPage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="bills" element={<BillsPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="advance" element={<AdvancePage />} />
          <Route path="retention" element={<RetentionPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="reports" element={<ProjectReportsPage />} />
          <Route path="contract" element={<ContractPage />} />
          <Route path="work-orders" element={<WorkOrdersPage />} />
        </Route>
        <Route
          path="/invoices"
          element={<FinanceRegistryPage mode="invoices" />}
        />
        <Route
          path="/payments"
          element={<FinanceRegistryPage mode="payments" />}
        />
        <Route
          path="/expenses"
          element={<FinanceRegistryPage mode="expenses" />}
        />
        <Route
          path="/materials"
          element={<SupplyRegistryPage mode="materials" />}
        />
        <Route
          path="/warehouse"
          element={<SupplyRegistryPage mode="warehouse" />}
        />
        <Route
          path="/suppliers"
          element={<SupplyRegistryPage mode="suppliers" />}
        />
        <Route
          path="/purchases"
          element={<SupplyRegistryPage mode="purchases" />}
        />
        <Route
          path="/employees"
          element={<PeopleRegistryPage mode="employees" />}
        />
        <Route
          path="/subcontractors"
          element={<PeopleRegistryPage mode="subcontractors" />}
        />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/account/security" element={<AccountSecurityPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/audit-logs" element={<AuditLogsPage />} />
        <Route path="/documents" element={<DocumentsRegistryPage />} />
        <Route path="/work-orders" element={<WorkOrdersPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
