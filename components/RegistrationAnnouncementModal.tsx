import React, { useEffect } from 'react';

interface RegistrationAnnouncementModalProps {
  onRegisterNow: () => void;
  onLater: () => void;
}

const RegistrationAnnouncementModal: React.FC<RegistrationAnnouncementModalProps> = ({
  onRegisterNow,
  onLater,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onLater();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onLater]);

  return (
    <div
      className="fixed inset-0 z-[9999] bg-[#10223d]/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-announcement-title"
      onClick={onLater}
    >
      <div
        className="bg-white rounded-[28px] max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#10223d] px-6 pt-8 pb-6 text-center overflow-hidden">
          <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#B932B8]/25 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-[#3084FB]/25 blur-2xl pointer-events-none" />

          <button
            type="button"
            onClick={onLater}
            aria-label="Close announcement"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <i className="fas fa-times text-sm"></i>
          </button>

          <div className="relative mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-[#B932B8] to-[#3084FB] flex items-center justify-center shadow-lg shadow-[#B932B8]/30">
            <i className="fas fa-bullhorn text-white text-2xl"></i>
          </div>

          <h2
            id="reg-announcement-title"
            className="relative text-2xl font-extrabold text-white tracking-tight leading-snug"
          >
            New Student Registration Is Open!
          </h2>
        </div>

        <div className="p-6 text-center space-y-6">
          <p className="text-slate-600 text-[15px] leading-relaxed">
            Registration for new students at{' '}
            <span className="font-bold text-[#10223d]">HOGAAN English Language Academy</span>{' '}
            has officially started. Secure your seat in our A1–C2 courses today.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onRegisterNow}
              className="flex-1 bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white font-bold py-3.5 px-5 rounded-xl shadow-lg shadow-[#B932B8]/25 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Register Now</span>
              <i className="fas fa-arrow-right text-xs"></i>
            </button>
            <button
              type="button"
              onClick={onLater}
              className="sm:w-32 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3.5 px-5 rounded-xl transition-colors cursor-pointer"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationAnnouncementModal;
