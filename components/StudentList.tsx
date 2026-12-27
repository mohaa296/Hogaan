import React, { useState } from 'react';
import { Student, RegistrationType, StudentStatus } from '../types';

interface StudentListProps {
  students: Student[];
  onApprove?: (id: string) => void;
  onBlock?: (id: string, reason: string) => void;
  onUnblock?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const StudentList: React.FC<StudentListProps> = ({
  students,
  onApprove,
  onBlock,
  onUnblock,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentStatus>(StudentStatus.APPROVED);
  const [blockTarget, setBlockTarget] = useState<Student | null>(null);
  const [blockReason, setBlockReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const countByStatus = (status: StudentStatus) => students.filter((s) => s.status === status).length;

  const filteredStudents = students.filter((s) => {
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q) ||
      s.country.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const formatGender = (gender: string) => {
    if (gender === 'Lab' || gender === 'Male') return 'Male';
    if (gender === 'Dhadig' || gender === 'Female') return 'Female';
    return gender;
  };

  const isPaid = (type: string) => type === RegistrationType.PAID || type === 'Paid';

  const statusBadge = (status: StudentStatus) => {
    if (status === StudentStatus.APPROVED) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (status === StudentStatus.BLOCKED) return 'bg-red-100 text-red-700 border-red-200';
    if (status === StudentStatus.REJECTED) return 'bg-slate-200 text-slate-700 border-slate-300';
    return 'bg-amber-100 text-amber-800 border-amber-200';
  };

  const tabs: { id: 'ALL' | StudentStatus; label: string; count: number }[] = [
    { id: StudentStatus.APPROVED, label: 'Approved', count: countByStatus(StudentStatus.APPROVED) },
    { id: StudentStatus.PENDING, label: 'Pending', count: countByStatus(StudentStatus.PENDING) },
    { id: StudentStatus.BLOCKED, label: 'Blocked', count: countByStatus(StudentStatus.BLOCKED) },
    { id: StudentStatus.REJECTED, label: 'Rejected', count: countByStatus(StudentStatus.REJECTED) },
    { id: 'ALL', label: 'All Students', count: students.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Student Management</h2>
          <p className="text-slate-500 text-sm">
            Approve applications, block or unblock accounts, and delete students.
          </p>
        </div>
        <div className="relative">
          <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
          <input
            type="text"
            placeholder="Search name, email, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 w-full md:w-80 rounded-full border border-slate-300 focus:ring-2 focus:ring-[#B932B8] outline-none transition-all text-sm"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              statusFilter === tab.id
                ? 'bg-[#10223d] text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-[#B932B8]'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
              statusFilter === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Student</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Payment</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Phone / Country</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Gender</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length > 0 ? filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{student.fullName}</div>
                    <div className="text-xs text-slate-500">{student.email}</div>
                    {student.status === StudentStatus.BLOCKED && student.blockedReason && (
                      <div className="text-[11px] font-semibold text-red-600 mt-1">
                        Reason: {student.blockedReason}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${statusBadge(student.status)}`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-700">
                        {isPaid(student.registrationType) ? 'Paid' : 'Free'}
                        {student.amount ? ` • ${student.currency === 'USD' ? '$' : ''}${student.amount}${student.currency === 'ETB' ? ' ETB' : ''}` : ''}
                      </span>
                      {student.paymentMethod && (
                        <span className="text-[10px] text-slate-500 font-semibold">{student.paymentMethod}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-700 font-medium">{student.phone}</div>
                    <div className="text-[11px] text-slate-400">{student.country}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      formatGender(student.gender) === 'Male' ? 'bg-indigo-100 text-indigo-700' : 'bg-pink-100 text-pink-700'
                    }`}>
                      {formatGender(student.gender)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {student.status === StudentStatus.PENDING && onApprove && (
                        <button
                          type="button"
                          onClick={() => onApprove(student.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                          title="Approve student"
                        >
                          Approve
                        </button>
                      )}
                      {student.status === StudentStatus.BLOCKED ? (
                        onUnblock && (
                          <button
                            type="button"
                            onClick={() => onUnblock(student.id)}
                            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                            title="Unblock student"
                          >
                            Unblock
                          </button>
                        )
                      ) : (
                        onBlock && (
                          <button
                            type="button"
                            onClick={() => {
                              setBlockTarget(student);
                              setBlockReason('');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                            title="Block student"
                          >
                            Block
                          </button>
                        )
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(student)}
                          className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                          title="Delete student"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <i className="fas fa-users-slash text-4xl mb-2 block"></i>
                    No students found in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Block Student Confirmation Modal */}
      {blockTarget && (
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setBlockTarget(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <i className="fas fa-ban text-lg"></i>
              </div>
              <div>
                <h3 className="text-base font-black text-[#10223d]">Block Student</h3>
                <p className="text-xs text-slate-500 font-medium">{blockTarget.fullName}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This will immediately block <strong className="text-slate-900">{blockTarget.email}</strong> from logging in, viewing courses, or posting in community chat.
            </p>
            <input
              type="text"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Optional reason (e.g., Unpaid fee, policy violation)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-amber-500 outline-none text-xs font-medium"
            />
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setBlockTarget(null)}
                className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onBlock?.(blockTarget.id, blockReason.trim() || 'Blocked by administrator');
                  setBlockTarget(null);
                  setBlockReason('');
                }}
                className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                Confirm Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Student Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
                <i className="fas fa-trash text-lg"></i>
              </div>
              <div>
                <h3 className="text-base font-black text-[#10223d]">Delete Student Permanently</h3>
                <p className="text-xs text-slate-500 font-medium">{deleteTarget.fullName}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-slate-900">{deleteTarget.email}</strong> from HOGAAN Academy? This action cannot be undone.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete?.(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
