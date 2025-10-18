import { AdminProvider } from './contexts/AdminContext';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import AdminLogin from './pages/AdminLogin';
import DashboardPage from './pages/admin/DashboardPage';
import ContactsPage from './pages/admin/ContactsPage';
import AppointmentsPage from './pages/admin/AppointmentsPage';
import CalendarPage from './pages/admin/CalendarPage';
import TreatmentsPage from './pages/admin/TreatmentsPage';
import CalendarSettingsPage from './pages/admin/CalendarSettingsPage';
import QuotesPage from './pages/admin/QuotesPage';
import InvoicesPage from './pages/admin/InvoicesPage';
import FilesPage from './pages/admin/FilesPage';
import ServiceCardsPage from './pages/admin/ServiceCardsPage';
import DebugToolsPage from './pages/admin/DebugToolsPage';
import GeneralDentistryPage from './pages/services/GeneralDentistryPage';
import CosmeticDentistryPage from './pages/services/CosmeticDentistryPage';
import DentalImplantsPage from './pages/services/DentalImplantsPage';
import PediatricCarePage from './pages/services/PediatricCarePage';
import OrthodonticsPage from './pages/services/OrthodonticsPage';
import EmergencyCarePage from './pages/services/EmergencyCarePage';

function App() {
  const path = window.location.pathname;

  if (path.startsWith('/admin')) {
    return (
      <AdminProvider>
        {path === '/admin/login' && <AdminLogin />}
        {path === '/admin' && <DashboardPage />}
        {path === '/admin/dashboard' && <DashboardPage />}
        {path === '/admin/contacts' && <ContactsPage />}
        {path === '/admin/appointments' && <AppointmentsPage />}
        {path === '/admin/calendar' && <CalendarPage />}
        {path === '/admin/treatments' && <TreatmentsPage />}
        {path === '/admin/calendar-settings' && <CalendarSettingsPage />}
        {path === '/admin/quotes' && <QuotesPage />}
        {path === '/admin/invoices' && <InvoicesPage />}
        {path === '/admin/files' && <FilesPage />}
        {path === '/admin/service-cards' && <ServiceCardsPage />}
        {path === '/admin/debug-tools' && <DebugToolsPage />}
      </AdminProvider>
    );
  }

  if (path === '/services/general-dentistry') {
    return <GeneralDentistryPage />;
  }

  if (path === '/services/cosmetic-dentistry') {
    return <CosmeticDentistryPage />;
  }

  if (path === '/services/dental-implants') {
    return <DentalImplantsPage />;
  }

  if (path === '/services/pediatric-care') {
    return <PediatricCarePage />;
  }

  if (path === '/services/orthodontics') {
    return <OrthodonticsPage />;
  }

  if (path === '/services/emergency-care') {
    return <EmergencyCarePage />;
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <About />
      <Services />
      <ContactForm />
      <Footer />
    </div>
  );
}

export default App;
