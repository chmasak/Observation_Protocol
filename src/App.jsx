import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import MainMenu from './pages/MainMenu';
import ExperimentSelect from './pages/ExperimentSelect';
import ExperimentSetup from './pages/ExperimentSetup';
import Observation from './pages/Observation';
import Outcome from './pages/Outcome';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-muted-foreground border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-mono text-xs text-muted-foreground tracking-widest">INITIALIZING SYSTEMS...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/" element={<MainMenu />} />
      <Route path="/experiments" element={<ExperimentSelect />} />
      <Route path="/setup/:scenarioId" element={<ExperimentSetup />} />
      <Route path="/observation/:scenarioId" element={<Observation />} />
      <Route path="/outcome" element={<Outcome />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App