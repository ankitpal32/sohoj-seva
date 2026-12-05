import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './LanguageContext';
import ScrollManager from './ScrollManager';
import LandingPage from '../features/landing/LandingPage';
import CitizenLayout from '../features/citizen/CitizenLayout';
import CitizenGuidePage from '../features/citizen/CitizenGuidePage';
import SupervisorLayout from '../features/supervisor/SupervisorLayout';
import SupervisorPage from '../features/supervisor/SupervisorPage';
import AppLayout from '../components/layout/AppLayout';
import DashboardPage from '../features/dashboard/DashboardPage';
import NewSessionPage from '../features/intake/NewSessionPage';
import AssessmentPage from '../features/assessment/AssessmentPage';
import SessionsPage from '../features/sessions/SessionsPage';
import SchemesPage from '../features/schemes/SchemesPage';
import SchemeDetailPage from '../features/schemes/SchemeDetailPage';
import InsightsPage from '../features/insights/InsightsPage';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* User 1: Citizen / Applicant Experience */}
          <Route path="/citizen" element={<CitizenLayout />}>
            <Route index element={<CitizenGuidePage />} />
          </Route>

          {/* Public Scheme Detail Pages */}
          <Route path="/schemes/:schemeId" element={<CitizenLayout />}>
            <Route index element={<SchemeDetailPage />} />
          </Route>

          {/* User 2: CSC / Jana Seva Kendra Operator Workspace (Primary) */}
          <Route path="/operator" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="new-session" element={<NewSessionPage />} />
            <Route path="new-session/workflow" element={<AssessmentPage />} />
            <Route path="sessions" element={<SessionsPage />} />
            <Route path="schemes" element={<SchemesPage />} />
            <Route path="schemes/:schemeId" element={<SchemeDetailPage />} />
            <Route path="insights" element={<InsightsPage />} />
          </Route>

          {/* User 3: Gram Panchayat Staff / Supervisor Overview */}
          <Route path="/supervisor" element={<SupervisorLayout />}>
            <Route index element={<SupervisorPage />} />
          </Route>

          {/* Preserve legacy Stage 1-12 bookmarks */}
          <Route
            path="/new-session"
            element={<Navigate to="/operator/new-session" replace />}
          />
          <Route
            path="/new-session/workflow"
            element={<Navigate to="/operator/new-session/workflow" replace />}
          />
          <Route
            path="/sessions"
            element={<Navigate to="/operator/sessions" replace />}
          />
          <Route
            path="/schemes"
            element={<Navigate to="/operator/schemes" replace />}
          />
          <Route
            path="/insights"
            element={<Navigate to="/operator/insights" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
