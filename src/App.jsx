import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import SubmitForm from './pages/SubmitForm.jsx';
import Records from './pages/Records.jsx';
import { FilePlus, ClipboardList, LogOut, LayoutDashboard } from 'lucide-react';
import { api } from './lib/api.js';

function AuthenticatedApp() {
  const { user, signOut } = useAuth();
  const [page, setPage] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'submit', label: 'New Submission', icon: FilePlus },
    { id: 'records', label: 'My Records', icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-6">
              <span className="font-bold text-slate-900 text-lg tracking-tight">FormFlow</span>
              <nav className="hidden sm:flex items-center gap-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setPage(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      page === item.id
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:block text-sm text-slate-500 truncate max-w-[200px]">
                {user?.email}
              </span>
              <button
                onClick={signOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </div>

        <div className="sm:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                page === item.id
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
        {page === 'submit' && <SubmitForm />}
        {page === 'records' && <Records />}
      </main>
    </div>
  );
}

function Dashboard({ onNavigate }) {
  const { user, session } = useAuth();
  const [count, setCount] = useState(null);

  useEffect(() => {
    let ignore = false;

    if (user) {
      api
        .getDetails(session?.token)
        .then((records) => {
          if (!ignore) setCount(Array.isArray(records) ? records.length : 0);
        })
        .catch(() => {
          if (!ignore) setCount(null);
        });
    }

    return () => {
      ignore = true;
    };
  }, [user, session]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1 text-sm">Welcome back, manage your submissions from here</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => onNavigate('submit')}
          className="group bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 text-left hover:shadow-md hover:border-emerald-200 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 group-hover:bg-emerald-100 transition-colors">
              <FilePlus className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">New Submission</h3>
              <p className="text-sm text-slate-500 mt-0.5">Create a new form entry</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('records')}
          className="group bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 text-left hover:shadow-md hover:border-emerald-200 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-sky-50 border border-sky-200 group-hover:bg-sky-100 transition-colors">
              <ClipboardList className="w-6 h-6 text-sky-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">My Records</h3>
              <p className="text-sm text-slate-500 mt-0.5">
                {count !== null ? `${count} submission${count !== 1 ? 's' : ''}` : 'View your submissions'}
              </p>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}

function AuthGate() {
  const { user, loading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (user) return <AuthenticatedApp />;

  if (showRegister) {
    return <Register onSwitchToLogin={() => setShowRegister(false)} />;
  }
  return <Login onSwitchToRegister={() => setShowRegister(true)} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
