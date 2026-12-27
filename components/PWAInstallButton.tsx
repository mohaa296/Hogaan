import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'desktop' | 'mobile';
  onAfterClick?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'desktop',
  onAfterClick,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      onAfterClick?.();
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      {variant === 'mobile' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg transition-all active:scale-[0.98] cursor-pointer"
        >
          <i className="fas fa-download text-xs"></i>
          <span>{isIOS && !isInstallable ? 'Install on iPhone / iPad' : 'Install App'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-sm bg-white/10 hover:bg-[#3084FB] border border-white/15 text-white text-[11px] font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
          title="Install HOGAAN App"
        >
          <i className="fas fa-download text-[10px]"></i>
          <span>Install App</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#10223d]/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-[24px] bg-white p-6 shadow-2xl border border-slate-200 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#B932B8] to-[#3084FB] text-white flex items-center justify-center shadow-lg">
              <i className="fas fa-mobile-alt text-2xl"></i>
            </div>
            <div>
              <h3 className="text-lg font-black text-[#10223d]">Install on iPhone / iPad</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                1. Tap the <strong className="text-[#10223d]">Share</strong> button in Safari.
                <br />
                2. Scroll down and tap <strong className="text-[#10223d]">Add to Home Screen</strong>.
                <br />
                3. Tap <strong className="text-[#10223d]">Add</strong> to launch HOGAAN like a native app.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowIOSGuide(false);
                onAfterClick?.();
              }}
              className="w-full rounded-xl bg-[#10223d] hover:bg-[#3084FB] py-3 text-xs font-black uppercase tracking-wider text-white transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default PWAInstallButton;
