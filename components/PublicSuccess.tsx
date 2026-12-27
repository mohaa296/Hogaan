import React from 'react';
import { Student } from '../types';

interface PublicSuccessProps {
  student: Student | null;
  onBackHome: () => void;
  onAutoLogin?: (student: Student) => void;
}

const PublicSuccess: React.FC<PublicSuccessProps> = ({ student, onBackHome }) => {
  return (
    <div className="min-h-screen bg-[#10223d] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute -top-12 -left-12 w-96 h-96 bg-[#B932B8]/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute -bottom-12 -right-12 w-96 h-96 bg-[#3084FB]/15 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-[32px] border border-white/15 shadow-2xl p-8 md:p-10 text-center space-y-6 animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-xl">
          <i className="fas fa-hourglass-half text-3xl"></i>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-black text-amber-300 uppercase tracking-widest flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse"></span>
            Payment Under Review
          </p>
          <h2 className="text-2xl font-black text-white leading-snug">
            Registration Submitted!
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Thank you for submitting your registration and payment receipt. Our admin team will verify your payment and approve your account shortly.
          </p>
        </div>

        {student && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-left space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Application ID</span>
              <span className="text-xs font-mono text-purple-300 font-bold uppercase">{student.id.toUpperCase()}</span>
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-white truncate">{student.fullName}</p>
              <p className="text-xs text-slate-400 truncate">{student.email}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Amount</p>
                <p className="text-white font-black mt-0.5">
                  {student.amount ? `${student.currency === 'USD' ? '$' : ''}${student.amount}${student.currency === 'ETB' ? ' ETB' : ''}` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Method</p>
                <p className="text-white font-black mt-0.5">{student.paymentMethod || 'N/A'}</p>
              </div>
            </div>
            {student.paymentReference && (
              <div className="pt-1">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Transaction Reference</p>
                <p className="text-xs font-mono text-emerald-300 font-bold mt-0.5 break-all">{student.paymentReference}</p>
              </div>
            )}
            <div className="flex justify-between items-center pt-2 border-t border-white/10">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Status</span>
              <span className="text-[10px] text-amber-300 font-black uppercase tracking-wider bg-amber-400/15 px-2.5 py-1 rounded-md border border-amber-400/30">
                Pending Payment Verification
              </span>
            </div>
          </div>
        )}

        <p className="text-[11px] text-slate-400 leading-relaxed">
          Once your payment is approved, you can sign in through the <strong className="text-white">Student Portal</strong> using your email or phone number to start your A1–C2 courses.
        </p>

        <button
          type="button"
          onClick={onBackHome}
          className="w-full bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white font-black py-4 rounded-xl transition-all active:scale-95 text-xs uppercase tracking-widest shadow-lg cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default PublicSuccess;
