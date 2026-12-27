import React, { useState } from 'react';
import { ActivityEvent } from '../types';

interface ActivityMonitorProps {
  events: ActivityEvent[];
  onRefresh: () => void;
}

const EVENT_STYLES: Record<ActivityEvent['type'], { label: string; icon: string; badge: string }> = {
  REGISTERED: { label: 'Registered', icon: 'fa-user-plus', badge: 'bg-blue-100 text-blue-700 border-blue-200' },
  APPROVED: { label: 'Approved', icon: 'fa-check-circle', badge: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Rejected', icon: 'fa-times-circle', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  BLOCKED: { label: 'Blocked', icon: 'fa-ban', badge: 'bg-red-100 text-red-700 border-red-200' },
  UNBLOCKED: { label: 'Unblocked', icon: 'fa-unlock', badge: 'bg-teal-100 text-teal-700 border-teal-200' },
  DELETED: { label: 'Deleted', icon: 'fa-trash', badge: 'bg-slate-200 text-slate-700 border-slate-300' },
  LOGIN: { label: 'Login', icon: 'fa-sign-in-alt', badge: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  LOGIN_BLOCKED: { label: 'Login Denied', icon: 'fa-shield-alt', badge: 'bg-rose-100 text-rose-700 border-rose-200' },
  CHAT_MESSAGE: { label: 'Chat', icon: 'fa-comments', badge: 'bg-purple-100 text-purple-700 border-purple-200' },
  CERTIFICATE_ISSUED: { label: 'Certificate', icon: 'fa-certificate', badge: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
};

const ActivityMonitor: React.FC<ActivityMonitorProps> = ({ events, onRefresh }) => {
  const [filter, setFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const filtered = events.filter((ev) => {
    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'REG' && (ev.type === 'REGISTERED' || ev.type === 'APPROVED' || ev.type === 'REJECTED')) ||
      (filter === 'LOGIN' && (ev.type === 'LOGIN' || ev.type === 'LOGIN_BLOCKED')) ||
      (filter === 'CHAT' && ev.type === 'CHAT_MESSAGE') ||
      (filter === 'CERT' && ev.type === 'CERTIFICATE_ISSUED') ||
      (filter === 'ADMIN' && (ev.type === 'BLOCKED' || ev.type === 'UNBLOCKED' || ev.type === 'DELETED'));

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ev.studentName.toLowerCase().includes(q) ||
      (ev.studentEmail || '').toLowerCase().includes(q) ||
      ev.details.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const filterTabs = [
    { id: 'ALL', label: 'All Activity' },
    { id: 'REG', label: 'Registrations' },
    { id: 'LOGIN', label: 'Logins' },
    { id: 'CHAT', label: 'Chat' },
    { id: 'CERT', label: 'Certificates' },
    { id: 'ADMIN', label: 'Blocks & Deletes' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Student Activity Monitor</h2>
          <p className="text-slate-500 text-sm">
            Track everything students do across HOGAAN Academy in real time ({events.length} events recorded).
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2.5 rounded-xl bg-[#10223d] hover:bg-[#3084FB] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <i className="fas fa-sync-alt text-[11px]"></i>
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#B932B8] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or action..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#B932B8] outline-none text-xs font-medium text-slate-800"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <i className="fas fa-stream text-4xl mb-3 opacity-30 block"></i>
            <p className="font-bold text-slate-500">No student activity matches your filter yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((ev) => {
              const style = EVENT_STYLES[ev.type] || EVENT_STYLES.REGISTERED;
              return (
                <div key={ev.id} className="p-4 sm:p-5 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start space-x-3.5 min-w-0">
                    <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shrink-0 ${style.badge}`}>
                      <i className={`fas ${style.icon}`}></i>
                      <span>{style.label}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#10223d] truncate">
                        {ev.studentName}
                        {ev.studentEmail && (
                          <span className="text-xs font-normal text-slate-400 ml-2">{ev.studentEmail}</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed break-words">{ev.details}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-400 shrink-0 sm:text-right">
                    {ev.timestamp}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityMonitor;
