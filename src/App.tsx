import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AdminPage } from '@/pages/AdminPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { AuthPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LandingPage } from '@/pages/LandingPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SchemeDetailPage } from '@/pages/SchemeDetailPage';
import { SchemesPage } from '@/pages/SchemesPage';

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Navbar />
            <main id="main-content" className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/schemes" element={<SchemesPage />} />
                <Route path="/schemes/:slug" element={<SchemeDetailPage />} />
                <Route path="/assistant" element={<AssistantPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
