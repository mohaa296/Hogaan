import React from 'react';
import { StudentStatus, Student } from '../types';
import { useLanguage } from '../LanguageContext';

interface SidebarProps {
  currentView: string;
  setView: (view: any) => void;
  students: Student[];
  adminEmail?: string;
  onAdminLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, students, adminEmail, onAdminLogout }) => {
  const { t } = useLanguage();
  const pendingCount = students.filter(s => s.status === StudentStatus.PENDING).length;
  const blockedCount = students.filter(s => s.status === StudentStatus.BLOCKED).length;

  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: 'fa-chart-pie' },
    { id: 'pending-list', label: t('pending_list'), icon: 'fa-clock', badge: pendingCount },
    { id: 'list', label: 'Manage Students', icon: 'fa-users', badge: blockedCount > 0 ? blockedCount : undefined, badgeColor: 'bg-amber-500' },
    { id: 'activity-log', label: 'Activity Log', icon: 'fa-stream' },
    { id: 'register', label: t('register'), icon: 'fa-user-plus' },
    { id: 'manage-courses', label: t('manage_courses'), icon: 'fa-layer-group' },
    { id: 'manage-certificates', label: 'Certificates', icon: 'fa-certificate' },
    { id: 'emails-log', label: 'Sent Emails', icon: 'fa-envelope-open-text' },
    { id: 'ai-insights', label: t('ai_insights'), icon: 'fa-robot' },
    { id: 'student-chat', label: 'Student Chat', icon: 'fa-comments' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-full fixed left-0 top-0 hidden md:flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-black tracking-wider text-[#B932B8]">HOGAAN</h1>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">{t('maamulka')}</p>
      </div>
      <nav className="flex-1 p-4 space-y-1.5 mt-2 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition-all cursor-pointer ${
              currentView === item.id
                ? 'bg-[#B932B8] text-white shadow-lg shadow-purple-900/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center space-x-3">
              <i className={`fas ${item.icon} w-5`}></i>
              <span className="font-medium text-sm">{item.label}</span>
            </div>
            {item.badge !== undefined && item.badge > 0 && (
              <span className={`${item.badgeColor || 'bg-red-500'} text-white text-[10px] font-bold px-2 py-0.5 rounded-full`}>
                {item.badge}
              </span>
            )}
          </button>
        ))}

        <div className="pt-4 mt-4 border-t border-slate-800 space-y-1.5">
          <button
            onClick={() => setView('landing')}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
          >
            <i className="fas fa-home w-5"></i>
            <span className="font-medium text-sm">Back to Website</span>
          </button>
          {onAdminLogout && (
            <button
              onClick={onAdminLogout}
              className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-red-400 hover:bg-red-950/50 hover:text-red-300 transition-all cursor-pointer"
            >
              <i className="fas fa-sign-out-alt w-5"></i>
              <span className="font-medium text-sm">Admin Sign Out</span>
            </button>
          )}
        </div>
      </nav>
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center space-x-3 p-2 bg-slate-800 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-[#B932B8] flex items-center justify-center text-xs font-bold shrink-0">AD</div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold truncate text-white">{adminEmail || 'Admin'}</p>
            <p className="text-[10px] text-emerald-400 font-semibold">Authorized Admin</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
