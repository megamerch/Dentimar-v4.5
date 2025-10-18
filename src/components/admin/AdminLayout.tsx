import { ReactNode } from 'react';
import {
  LayoutDashboard,
  Calendar,
  MessageSquare,
  FileText,
  Receipt,
  Settings,
  LogOut,
  Stethoscope,
  FolderOpen,
  Image,
  Bug
} from 'lucide-react';

interface AdminLayoutProps {
  children: ReactNode;
  currentPage: string;
}

export default function AdminLayout({ children, currentPage }: AdminLayoutProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
    { id: 'appointments', label: 'Appointments', icon: Calendar, href: '/admin/appointments' },
    { id: 'calendar-view', label: 'Calendar View', icon: Calendar, href: '/admin/calendar' },
    { id: 'contacts', label: 'Contacts', icon: MessageSquare, href: '/admin/contacts' },
    { id: 'treatments', label: 'Treatments', icon: Stethoscope, href: '/admin/treatments' },
    { id: 'quotes', label: 'Quotes', icon: FileText, href: '/admin/quotes' },
    { id: 'invoices', label: 'Invoices', icon: Receipt, href: '/admin/invoices' },
    { id: 'files', label: 'Files', icon: FolderOpen, href: '/admin/files' },
    { id: 'service-cards', label: 'Service Cards', icon: Image, href: '/admin/service-cards' },
    { id: 'calendar-settings', label: 'Calendar Settings', icon: Settings, href: '/admin/calendar-settings' },
    { id: 'debug-tools', label: 'Debug Tools', icon: Bug, href: '/admin/debug-tools' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('admin_logged_in');
    window.location.href = '/admin';
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-64 bg-white shadow-lg flex-shrink-0">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Dentimar Admin</h2>
        </div>
        <nav className="p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </a>
            );
          })}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg mb-1 text-red-600 hover:bg-red-50 transition-colors w-full mt-4"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
}
