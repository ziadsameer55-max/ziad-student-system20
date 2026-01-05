
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
  Users, Layers, CreditCard, BarChart, FileText, Plus, Trash2, 
  UserPlus, Calendar, CheckCircle, AlertCircle, Phone, 
  MessageSquare, ShieldAlert, Menu, X, History, Sun, Moon, Laptop,
  Lock, KeyRound, LogIn
} from 'lucide-react';
import * as DB from './db';
import { AppState, Role } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import GroupsPage from './pages/GroupsPage';
import GroupDetails from './pages/GroupDetails';
import StudentsPage from './pages/StudentsPage';
import PaymentsPage from './pages/PaymentsPage';
import ReportsPage from './pages/ReportsPage';
import LogsPage from './pages/LogsPage';

// Helper component to protect routes - defined outside to avoid hook issues
const AdminRoute = ({ element, user }: { element: React.ReactElement, user: Role }) => {
  return user === Role.ADMIN ? element : <Navigate to="/" replace />;
};

const LoginModal: React.FC<{ isOpen: boolean; onClose: () => void; onSucceed: () => void }> = ({ isOpen, onClose, onSucceed }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin2005' && password === 'fhyfSWEV356##HV$') {
      onSucceed();
      setError('');
      setUsername('');
      setPassword('');
    } else {
      setError('بيانات الدخول غير صحيحة، يرجى المحاولة مرة أخرى.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[250] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#0f172a] w-full max-w-md rounded-[40px] shadow-2xl border border-slate-200 dark:border-white/5 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-10 bg-indigo-600 text-white text-center relative">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-all">
            <X size={20} />
          </button>
          <div className="inline-flex p-5 bg-white/10 rounded-3xl mb-4">
            <Lock size={40} />
          </div>
          <h2 className="text-2xl font-black tracking-tighter">بوابة التحقق الآمنة</h2>
          <p className="text-indigo-100 font-bold text-xs mt-2 uppercase tracking-widest">مخصص لمسؤولي النظام فقط</p>
        </div>
        
        <form onSubmit={handleLogin} className="p-10 space-y-6">
          {error && (
            <div className="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 p-4 rounded-2xl text-xs font-black flex items-center gap-3 border border-rose-100 dark:border-rose-500/20 animate-bounce">
              <AlertCircle size={18} /> {error}
            </div>
          )}
          
          <div className="space-y-2 text-right">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">اسم المستخدم</label>
            <div className="relative">
              <input 
                type="text" 
                required 
                className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/5 p-4 pr-12 rounded-2xl font-bold dark:text-white outline-none focus:border-indigo-600 transition-all"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"><LogIn size={20} /></div>
            </div>
          </div>

          <div className="space-y-2 text-right">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">كلمة المرور</label>
            <div className="relative">
              <input 
                type="password" 
                required 
                className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/5 p-4 pr-12 rounded-2xl font-bold dark:text-white outline-none focus:border-indigo-600 transition-all"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"><KeyRound size={20} /></div>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black text-lg shadow-xl shadow-indigo-600/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            تسجيل الدخول <ShieldAlert size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

const Layout: React.FC<{ 
  children: React.ReactNode; 
  user: Role; 
  onRoleSwitch: () => void;
  isDark: boolean; 
  setIsDark: (d: boolean) => void 
}> = ({ children, user, onRoleSwitch, isDark, setIsDark }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  const menuItems = [
    { name: 'لوحة التحكم', icon: BarChart, path: '/' },
    { name: 'المجموعات', icon: Layers, path: '/groups' },
    { name: 'إدارة الطلاب', icon: Users, path: '/students' },
    { name: 'الخزينة والتحصيل', icon: CreditCard, path: '/payments' },
    { name: 'التقارير والأرشفة', icon: FileText, path: '/reports', adminOnly: true },
    { name: 'السجل الأمني', icon: History, path: '/logs', adminOnly: true },
  ];

  return (
    <div className={`flex min-h-screen ${isDark ? 'dark' : ''} text-right font-['Cairo']`} dir="rtl">
      <aside className={`${isSidebarOpen ? 'w-80' : 'w-24'} transition-all duration-500 bg-[#0f172a] dark:bg-[#020617] text-white flex flex-col fixed h-full z-[60] shadow-2xl no-print border-l border-white/5`}>
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <div className={`overflow-hidden transition-all ${!isSidebarOpen && 'opacity-0 w-0'}`}>
            <span className="text-2xl font-black text-indigo-400">نظام</span>
            <span className="text-2xl font-black text-white mr-1">المتفوق</span>
          </div>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/10 rounded-xl">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 mt-10 px-6 space-y-2">
          {menuItems.map((item) => {
            if (item.adminOnly && user !== Role.ADMIN) return null;
            const active = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`flex items-center p-4 rounded-2xl transition-all ${active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <item.icon size={22} />
                <span className={`mr-4 font-bold transition-all ${!isSidebarOpen && 'opacity-0 w-0 hidden'}`}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/5">
           <button 
            onClick={onRoleSwitch}
            className={`w-full flex items-center justify-center p-4 rounded-xl transition-all font-black text-xs ${user === Role.ADMIN ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
          >
            <ShieldAlert size={16} className="ml-2" />
            {isSidebarOpen ? (user === Role.ADMIN ? 'تسجيل الخروج (Admin)' : 'تحويل لـ مسؤول') : ''}
          </button>
        </div>
      </aside>

      <main className={`flex-1 transition-all ${isSidebarOpen ? 'mr-80' : 'mr-24'} bg-slate-50 dark:bg-[#020617] min-h-screen`}>
        <header className="bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md p-6 flex justify-between items-center sticky top-0 z-50 no-print border-b border-slate-200 dark:border-white/5">
          <div className="flex items-center gap-4">
            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black border flex items-center gap-2 ${user === Role.ADMIN ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400' : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-indigo-400'}`}>
              {user === Role.ADMIN ? <Lock size={12} /> : <Users size={12} />}
              {user === Role.ADMIN ? 'ADMIN ACCESS' : 'ASSISTANT ACCESS'}
            </div>
            {user === Role.ADMIN && <div className="text-[10px] font-bold text-emerald-500 animate-pulse flex items-center gap-1">● جلسة نشطة</div>}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-3 bg-slate-100 dark:bg-white/5 rounded-xl transition-all hover:scale-110">{isDark ? <Sun size={20} /> : <Moon size={20} />}</button>
            <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-600/20">{user[0]}</div>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<Role>(Role.ASSISTANT);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [db, setDb] = useState<AppState>(DB.getDB());
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const handleStorage = () => setDb(DB.getDB());
    window.addEventListener('storage', handleStorage);
    
    const d = DB.getDB(); 
    d.currentUser = user; 
    DB.saveDB(d);
    
    return () => window.removeEventListener('storage', handleStorage);
  }, [user]);

  const handleRoleSwitch = () => {
    if (user === Role.ADMIN) {
      setUser(Role.ASSISTANT);
      setIsAdminAuthenticated(false);
    } else {
      if (isAdminAuthenticated) {
        setUser(Role.ADMIN);
      } else {
        setShowLogin(true);
      }
    }
  };

  const handleLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    setUser(Role.ADMIN);
    setShowLogin(false);
  };

  return (
    <HashRouter>
      <Layout 
        user={user} 
        onRoleSwitch={handleRoleSwitch} 
        isDark={isDark} 
        setIsDark={setIsDark}
      >
        <Routes>
          <Route path="/" element={<Dashboard db={db} onRefresh={() => setDb(DB.getDB())} />} />
          <Route path="/groups" element={<GroupsPage db={db} onRefresh={() => setDb(DB.getDB())} user={user} />} />
          <Route path="/groups/:id" element={<GroupDetails db={db} onRefresh={() => setDb(DB.getDB())} user={user} />} />
          <Route path="/students" element={<StudentsPage db={db} onRefresh={() => setDb(DB.getDB())} user={user} />} />
          <Route path="/payments" element={<PaymentsPage db={db} onRefresh={() => setDb(DB.getDB())} user={user} />} />
          
          <Route path="/reports" element={<AdminRoute user={user} element={<ReportsPage db={db} onRefresh={() => setDb(DB.getDB())} />} />} />
          <Route path="/logs" element={<AdminRoute user={user} element={<LogsPage db={db} />} />} />
        </Routes>
      </Layout>

      <LoginModal 
        isOpen={showLogin} 
        onClose={() => setShowLogin(false)} 
        onSucceed={handleLoginSuccess} 
      />
    </HashRouter>
  );
}
