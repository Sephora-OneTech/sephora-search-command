import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppFrame } from './components/AppFrame';
import { useStore } from './state/store';
import CommandCenter from './pages/CommandCenter';
import MarketPage from './pages/MarketPage';
import Queue from './pages/Queue';
import IssuePage from './pages/IssuePage';
import Approvals from './pages/Approvals';
import GlobalIssues from './pages/GlobalIssues';
import AIVisibility from './pages/AIVisibility';
import Wins from './pages/Wins';
import Brands from './pages/Brands';
import Impact from './pages/Impact';
import MyTasks from './pages/MyTasks';
import Studio from './pages/Studio';
import EmailDigest from './pages/EmailDigest';
import JiraTicket from './pages/JiraTicket';
import Personas from './pages/Personas';
import Flows from './pages/Flows';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function Home() {
  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  const { authed } = useStore();
  const { pathname } = useLocation();
  if (!authed) return pathname === '/login' ? <Login /> : <Navigate to="/login" replace />;
  if (pathname === '/login') return <Navigate to="/dashboard" replace />;
  return (
    <AppFrame>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/command-center" element={<CommandCenter />} />
        <Route path="/markets/:marketId" element={<MarketPage />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/issues/:issueId" element={<IssuePage />} />
        <Route path="/approvals" element={<Approvals />} />
        <Route path="/global-issues" element={<GlobalIssues />} />
        <Route path="/ai-visibility" element={<Navigate to="/ai-visibility/prompts" replace />} />
        <Route path="/ai-visibility/:tab" element={<AIVisibility />} />
        <Route path="/wins" element={<Wins />} />
        <Route path="/brands" element={<Brands />} />
        <Route path="/brands/:brand" element={<Brands />} />
        <Route path="/impact" element={<Impact />} />
        <Route path="/my-tasks" element={<MyTasks />} />
        <Route path="/studio" element={<Navigate to="/studio/agents" replace />} />
        <Route path="/studio/:tab" element={<Studio />} />
        <Route path="/mock/email-digest" element={<EmailDigest />} />
        <Route path="/mock/jira-ticket" element={<JiraTicket />} />
        <Route path="/personas" element={<Personas />} />
        <Route path="/flows" element={<Flows />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </AppFrame>
  );
}
