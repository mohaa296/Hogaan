import React, { useEffect, useState } from 'react';
import { useLanguage } from '../LanguageContext';

interface EmailRecord {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  body: string;
  status: 'APPROVED' | 'REJECTED';
  sentAt: string;
}

interface EmailsLogProps {
  onBack?: () => void;
}

export const EmailsLog: React.FC<EmailsLogProps> = ({ onBack }) => {
  const { language, t } = useLanguage();
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'APPROVED' | 'REJECTED'>('ALL');
  const [selectedEmail, setSelectedEmail] = useState<EmailRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/emails');
      if (res.ok) {
        const data = await res.json();
        setEmails(data);
      }
    } catch (err) {
      console.error('Error fetching simulated emails:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();

    // Set up polling for new emails or we can rely on user navigation,
    // let's poll every 5 seconds for live email tracking
    const interval = setInterval(fetchEmails, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleClearLogs = async () => {
    if (!window.confirm(language === 'so' 
      ? 'Ma xaqiiqsan tahay inaad tirtirto dhammaan diiwaanka e-mailyada ee la diray?' 
      : 'Are you sure you want to purge all simulated email dispatch history?')) return;
    
    setActionLoading(true);
    try {
      const res = await fetch('/api/emails/clear', { method: 'POST' });
      if (res.ok) {
        setEmails([]);
        setSelectedEmail(null);
      }
    } catch (err) {
      console.error('Error clearing emails:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredEmails = emails.filter(email => {
    const query = search.toLowerCase();
    const matchesSearch = 
      email.fullName.toLowerCase().includes(query) ||
      email.email.toLowerCase().includes(query) ||
      email.subject.toLowerCase().includes(query);

    const matchesStatus = 
      statusFilter === 'ALL' || 
      email.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6" id="emails-log-panel">
      {/* Header and Counters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/95 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#B932B8]/10 text-[#B932B8] flex items-center justify-center shrink-0">
            <i className="fas fa-magic text-xl"></i>
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {language === 'so' ? 'Nidaamka E-mailyada Tooska ah' : 'Simulated SMTP Email Hub'}
            </h2>
            <p className="text-xs text-slate-550">
              {language === 'so' 
                ? 'La-socodka fariimaha tooska ah ee loo diro ardayda marka la ansixiyo ama la diido.' 
                : 'Real-time dispatch logger for simulated automated status change emails.'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 self-end md:self-auto">
          {emails.length > 0 && (
            <button
              onClick={handleClearLogs}
              disabled={actionLoading}
              className="px-4 py-2.5 border border-red-200 hover:bg-red-50 text-red-650 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-2"
            >
              <i className="fas fa-trash-alt"></i>
              <span>{language === 'so' ? 'Tirtir Log-ga' : 'Clear Email Logs'}</span>
            </button>
          )}
          {onBack && (
            <button
              onClick={onBack}
              className="px-4 py-2.5 border border-slate-200 text-slate-650 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              {t('go_back')}
            </button>
          )}
        </div>
      </div>

      {/* Grid counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-205/90 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-450 uppercase tracking-widest">
              {language === 'so' ? 'Wadarta la Diray' : 'Total Dispatched'}
            </p>
            <h3 className="text-2xl font-black text-slate-850 mt-1">{emails.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <i className="fas fa-paper-plane text-sm"></i>
          </div>
        </div>

        <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
              {language === 'so' ? 'La Ansixiyay (Emails)' : 'Approval Alerts'}
            </p>
            <h3 className="text-2xl font-black text-emerald-850 mt-1">
              {emails.filter(e => e.status === 'APPROVED').length}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-650 flex items-center justify-center font-bold">
            <i className="fas fa-check-double text-sm"></i>
          </div>
        </div>

        <div className="bg-rose-50/50 p-5 rounded-2xl border border-rose-100/90 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-rose-700 uppercase tracking-widest">
              {language === 'so' ? 'La Diiday (Emails)' : 'Decline Alerts'}
            </p>
            <h3 className="text-2xl font-black text-rose-850 mt-1">
              {emails.filter(e => e.status === 'REJECTED').length}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-650 flex items-center justify-center font-bold">
            <i className="fas fa-times text-sm"></i>
          </div>
        </div>
      </div>

      {/* Main filter, list & preview row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Email List Sidebar */}
        <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col h-[600px]">
          {/* Search and Filters */}
          <div className="space-y-3 mb-4">
            <div className="relative">
              <i className="fas fa-search absolute left-4.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
              <input
                type="text"
                placeholder={language === 'so' ? 'Ku raadi magac, email...' : 'Search by name, email...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-xs pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#B932B8]/15 focus:border-[#B932B8]"
              />
            </div>
            
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-50/70 border border-slate-150 rounded-xl text-[11px] font-bold">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`py-2 px-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'ALL' 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {language === 'so' ? 'Dhammaan' : 'All'}
              </button>
              <button
                onClick={() => setStatusFilter('APPROVED')}
                className={`py-2 px-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'APPROVED' 
                    ? 'bg-emerald-600 text-white shadow-xs' 
                    : 'text-slate-500 hover:text-emerald-600'
                }`}
              >
                {language === 'so' ? 'La Ansixiyay' : 'Approved'}
              </button>
              <button
                onClick={() => setStatusFilter('REJECTED')}
                className={`py-2 px-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'REJECTED' 
                    ? 'bg-rose-600 text-white shadow-xs' 
                    : 'text-slate-500 hover:text-rose-600'
                }`}
              >
                {language === 'so' ? 'La Diiday' : 'Declined'}
              </button>
            </div>
          </div>

          {/* Email records list */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 text-xs">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
                <i className="fas fa-spinner animate-spin text-xl text-[#B932B8]"></i>
                <span>Loading emails stream...</span>
              </div>
            ) : filteredEmails.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                <div className="w-12 h-12 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-slate-300 mb-3">
                  <i className="fas fa-envelope-open text-base"></i>
                </div>
                <p className="font-bold">{language === 'so' ? 'Wax fariin ah lama helin' : 'No dispatched emails found'}</p>
                <p className="text-[11px] mt-1 text-slate-450 leading-relaxed">
                  {language === 'so' 
                    ? 'Marka aad la ansixiyo ama la diido ardayda ku jirta liiska PENDING, e-mailyada ayaa toos halkan ugu soo dhici doona.' 
                    : 'When you change a student status, simulated automated emails will instantly stream here.'}
                </p>
              </div>
            ) : (
              filteredEmails.map((email) => (
                <button
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col space-y-1.5 ${
                    selectedEmail?.id === email.id
                      ? 'bg-[#B932B8]/8 border-[#B932B8] ring-1 ring-[#B932B8]/20 shadow-xs'
                      : 'bg-white hover:bg-slate-50 border-slate-150'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-slate-800 text-[12px] truncate max-w-[150px]">
                      {email.fullName}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 font-medium font-mono">
                      {email.sentAt.split(' ').slice(-1)[0] || email.sentAt}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider shrink-0 uppercase ${
                      email.status === 'APPROVED' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {email.status}
                    </span>
                    <span className="text-slate-400 font-mono text-[9px] truncate">
                      {email.email}
                    </span>
                  </div>

                  <p className="text-slate-650 font-bold text-[11px] truncate">
                    {email.subject}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Live email preview workspace */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col h-[600px] overflow-hidden">
          {selectedEmail ? (
            <div className="flex flex-col h-full overflow-hidden animate-in fade-in duration-200">
              {/* Simulated Mail Client Header */}
              <div className="border-b border-slate-100 pb-4 shrink-0 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-[10px] uppercase font-black tracking-wider text-slate-450">
                    <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span>{language === 'so' ? 'Adeegga Diray: HOGAAN Live SMTP' : 'Sender: HOGAAN Automated Mailer'}</span>
                  </div>
                  <span className="bg-slate-100 text-slate-600 text-[9px] font-mono px-2 py-0.5 rounded-md font-bold">
                    Email ID: {selectedEmail.id}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-md font-black text-slate-900 leading-tight">
                    {selectedEmail.subject}
                  </h3>
                  
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs pt-1">
                    <span className="text-slate-400 font-bold">{language === 'so' ? 'Ku:' : 'To:'}</span>
                    <span className="font-extrabold text-[#B932B8]">{selectedEmail.fullName}</span>
                    <span className="text-slate-450 font-mono">({selectedEmail.email})</span>
                  </div>
                  
                  <div className="text-[11px] text-slate-450 flex items-center space-x-2 pt-0.5">
                    <span>{language === 'so' ? 'Taariikhda:' : 'Sent on:'}</span>
                    <span className="font-bold">{selectedEmail.sentAt}</span>
                  </div>
                </div>
              </div>

              {/* Email Content Container resembling a real Gmail inbox preview */}
              <div className="flex-1 overflow-y-auto bg-slate-50 p-6 rounded-2xl border border-slate-150 my-4">
                {/* Brand Header */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-4 rounded-xl mb-4 text-center">
                  <h4 className="text-white text-md font-extrabold tracking-wider">HOGAAN ONLINE ACADEMY</h4>
                  <p className="text-[9px] text-[#B932B8] uppercase tracking-widest font-black mt-0.5">
                    Interactive Student Portal Updates
                  </p>
                </div>

                {/* Email Body Text */}
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans font-medium space-y-4">
                  {selectedEmail.body}
                </div>

                {/* Brand Footer */}
                <div className="text-center text-[10px] text-slate-400 mt-6 space-y-1">
                  <p className="font-bold">Hogaan Student Management System Inc. • Mogadishu, Somalia</p>
                  <p>Disclaimer: This is a fully automated secure simulated email notification. Do not reply directly.</p>
                </div>
              </div>

              {/* simulated client controls */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 shrink-0 text-xs">
                <span className="text-[11px] text-emerald-600 font-extrabold flex items-center space-x-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>{language === 'so' ? 'Log-ga la diray guuloow' : 'Delivered and Saved Successfully'}</span>
                </span>
                
                <button
                  onClick={() => {
                    const el = document.createElement('textarea');
                    el.value = selectedEmail.body;
                    document.body.appendChild(el);
                    el.select();
                    document.execCommand('copy');
                    document.body.removeChild(el);
                    alert(language === 'so' ? 'E-mailka waa la koobiyeeyay!' : 'Email body contents copied to clipboard!');
                  }}
                  className="px-3.5 py-2 hover:bg-slate-50 border border-slate-200 rounded-xl transition-all font-bold cursor-pointer flex items-center space-x-1.5 text-slate-650"
                >
                  <i className="far fa-copy"></i>
                  <span>{language === 'so' ? 'Koobi gareey' : 'Copy Email Text'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-16 h-16 rounded-3xl bg-slate-50 border border-slate-100 text-slate-350 flex items-center justify-center mb-4 text-xl">
                <i className="fas fa-desktop"></i>
              </div>
              <h4 className="font-extrabold text-slate-700 text-sm">{language === 'so' ? 'E-mailyada HOGAAN' : 'Inbox Interactive Workstation'}</h4>
              <p className="text-xs max-w-sm mt-1.5 text-slate-450 leading-relaxed">
                {language === 'so'
                  ? 'Fadlan ka dooro mid ka mid ah e-mailyada la diray dhanka bidix si aad u aragto qaabka uu ugu muuqdo ardayga!'
                  : 'Please select any dispatched automated notification from the left list to inspect its styling and Somali-English translation copy.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
