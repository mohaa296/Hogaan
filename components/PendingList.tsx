import React, { useState } from 'react';
import { Student, StudentStatus, RegistrationType } from '../types';

interface PendingListProps {
  students: Student[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

const PendingList: React.FC<PendingListProps> = ({ students, onApprove, onReject }) => {
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const pendingStudents = students.filter(s => s.status === StudentStatus.PENDING);

  const isPaid = (type: string) => type === RegistrationType.PAID || type === 'Paid';
  const formatGender = (gender: string) => {
    if (gender === 'Lab' || gender === 'Male') return 'Male';
    if (gender === 'Dhadig' || gender === 'Female') return 'Female';
    return gender;
  };

  const handleApprove = (id: string) => {
    setConfirmRejectId(null);
    setApprovingId(id);
    setTimeout(() => {
      onApprove(id);
      setApprovingId(null);
      setSelectedStudent(null);
    }, 1200);
  };

  const handleReject = (id: string) => {
    onReject(id);
    setConfirmRejectId(null);
    if (selectedStudent?.id === id) {
      setSelectedStudent(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">New Applications (Pending)</h2>
          <p className="text-slate-500">Total: {pendingStudents.length} students awaiting review</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Student</th>
                <th className="px-6 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Type / Amount</th>
                <th className="px-6 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Phone</th>
                <th className="px-6 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingStudents.length > 0 ? pendingStudents.map((student) => (
                <tr key={student.id} className="group hover:bg-slate-50/80 transition-all cursor-pointer" onClick={() => setSelectedStudent(student)}>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors">
                        <i className="fas fa-user text-sm"></i>
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{student.fullName}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase">{student.country}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase w-fit mb-1 ${
                        isPaid(student.registrationType)
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {isPaid(student.registrationType) ? 'Paid' : 'Free'}
                      </span>
                      {student.amount && (
                        <span className="text-sm font-bold text-slate-700">
                          {student.currency === 'USD' ? '$' : ''}{student.amount}{student.currency === 'ETB' ? ' ETB' : ''}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">{student.phone}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedStudent(student); }}
                        className="bg-slate-900 text-white text-[10px] font-black uppercase py-2 px-4 rounded-lg hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                      >
                        Review Form
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-slate-400">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-inbox text-2xl opacity-20"></i>
                    </div>
                    <p className="font-bold text-slate-300">No pending applications right now.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStudent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => !approvingId && setSelectedStudent(null)}></div>

          <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-slate-900 p-8 text-white relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-2xl font-bold shadow-lg shadow-emerald-500/20">
                    {selectedStudent.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedStudent.fullName}</h3>
                    <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest">
                      {isPaid(selectedStudent.registrationType) ? 'Paid' : 'Free'} Application
                    </p>
                  </div>
                </div>
                {!approvingId && (
                  <button onClick={() => setSelectedStudent(null)} className="text-slate-400 hover:text-white transition-colors">
                    <i className="fas fa-times text-xl"></i>
                  </button>
                )}
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</p>
                  <p className="text-slate-800 font-medium">{selectedStudent.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone</p>
                  <p className="text-slate-800 font-medium">{selectedStudent.phone}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Country</p>
                  <p className="text-slate-800 font-medium">{selectedStudent.country}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gender</p>
                  <p className="text-slate-800 font-medium">{formatGender(selectedStudent.gender)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date of Birth</p>
                  <p className="text-slate-800 font-medium">{selectedStudent.birthDate}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fee Amount</p>
                  <p className="text-emerald-600 font-bold">
                    {selectedStudent.amount ? `${selectedStudent.currency === 'USD' ? '$' : ''}${selectedStudent.amount}${selectedStudent.currency === 'ETB' ? ' ETB' : ''}` : 'FREE'}
                  </p>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Address</p>
                  <p className="text-slate-800 font-medium">{selectedStudent.address}</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4 pt-6 border-t border-slate-100">
                <button
                  disabled={!!approvingId}
                  onClick={() => handleApprove(selectedStudent.id)}
                  className={`flex-1 py-4 rounded-2xl font-black uppercase text-sm tracking-widest transition-all flex items-center justify-center shadow-lg active:scale-95 ${
                    approvingId === selectedStudent.id
                      ? 'bg-slate-100 text-slate-400'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'
                  }`}
                >
                  {approvingId === selectedStudent.id ? (
                    <>
                      <i className="fas fa-circle-notch fa-spin mr-3"></i>
                      Sending Notification...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-check-circle mr-3"></i>
                      Approve Application
                    </>
                  )}
                </button>
                {confirmRejectId === selectedStudent.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      disabled={!!approvingId}
                      onClick={() => handleReject(selectedStudent.id)}
                      className="px-6 py-4 rounded-2xl bg-red-600 text-white font-black uppercase text-xs tracking-widest hover:bg-red-700 transition-all active:scale-95 shadow-lg"
                    >
                      <i className="fas fa-times-circle mr-2"></i>
                      Confirm Reject
                    </button>
                    <button
                      disabled={!!approvingId}
                      onClick={() => setConfirmRejectId(null)}
                      className="px-4 py-4 rounded-2xl bg-slate-100 text-slate-600 font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    disabled={!!approvingId}
                    onClick={() => setConfirmRejectId(selectedStudent.id)}
                    className="px-8 py-4 rounded-2xl bg-red-50 text-red-600 font-black uppercase text-sm tracking-widest hover:bg-red-100 transition-all active:scale-95"
                  >
                    <i className="fas fa-times-circle mr-3"></i>
                    Reject Application
                  </button>
                )}
              </div>

              {approvingId === selectedStudent.id && (
                <p className="text-center mt-4 text-xs font-bold text-emerald-600 animate-pulse">
                  An approval email is being sent to {selectedStudent.email}...
                </p>
              )}
              {confirmRejectId === selectedStudent.id && !approvingId && (
                <p className="text-center mt-4 text-xs font-bold text-red-600">
                  If you confirm, a rejection email will be sent to {selectedStudent.email}.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingList;
