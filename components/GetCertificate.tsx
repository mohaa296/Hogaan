import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { CertificateRecord } from '../types';

interface GetCertificateProps {
  certificates?: CertificateRecord[];
  onBack: () => void;
}

const loadImageElement = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load certificate image'));
    img.src = src;
  });
};

const GetCertificate: React.FC<GetCertificateProps> = ({ certificates = [], onBack }) => {
  const [code, setCode] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [verifiedCert, setVerifiedCert] = useState<CertificateRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [downloadingFormat, setDownloadingFormat] = useState<'png' | 'pdf' | null>(null);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(digitsOnly);
    if (errorMessage) setErrorMessage('');
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    setVerifiedCert(null);
    setErrorMessage('');

    if (!/^\d{6}$/.test(trimmed)) {
      setErrorMessage('The not found');
      return;
    }

    setIsChecking(true);
    try {
      const response = await fetch(`/api/certificates/verify/${trimmed}`);
      const data = await response.json();

      if (response.ok && data?.found && data?.certificate) {
        setVerifiedCert(data.certificate);
      } else {
        setErrorMessage('The not found');
      }
    } catch {
      const localMatch = certificates.find(c => String(c.code || '').trim() === trimmed);
      if (localMatch) {
        setVerifiedCert(localMatch);
      } else {
        setErrorMessage('The not found');
      }
    } finally {
      setIsChecking(false);
    }
  };

  const handleDownloadPng = async () => {
    if (!verifiedCert?.imageUrl || downloadingFormat) return;
    setDownloadingFormat('png');
    try {
      const img = await loadImageElement(verifiedCert.imageUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(img, 0, 0);
      const pngDataUrl = canvas.toDataURL('image/png');

      const link = document.createElement('a');
      link.href = pngDataUrl;
      link.download = `hogaan-certificate-${verifiedCert.code}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      const link = document.createElement('a');
      link.href = verifiedCert.imageUrl;
      link.download = `hogaan-certificate-${verifiedCert.code}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!verifiedCert?.imageUrl || downloadingFormat) return;
    setDownloadingFormat('pdf');
    try {
      const img = await loadImageElement(verifiedCert.imageUrl);
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      const orientation = width > height ? 'landscape' : 'portrait';

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(img, 0, 0);
      const imgData = canvas.toDataURL('image/jpeg', 0.95);

      const pdf = new jsPDF({
        orientation,
        unit: 'px',
        format: [width, height]
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
      pdf.save(`hogaan-certificate-${verifiedCert.code}.pdf`);
    } catch {
      window.print();
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-300">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button
            type="button"
            onClick={onBack}
            className="text-slate-600 hover:text-[#B932B8] flex items-center space-x-2.5 font-bold transition-colors active:scale-95 text-sm"
          >
            <i className="fas fa-arrow-left text-xs"></i>
            <span>Back Home</span>
          </button>
          <span className="text-xs font-black uppercase tracking-widest text-slate-400">
            Certificate Verification
          </span>
        </div>

        {/* Verification Form Card */}
        <div className="bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-[#10223d] px-8 py-8 text-center text-white relative overflow-hidden">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#B932B8] to-[#3084FB] flex items-center justify-center shadow-lg">
              <i className="fas fa-certificate text-2xl text-white"></i>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">Get Certificate</h1>
            <p className="text-xs md:text-sm text-white/75 font-medium mt-2 max-w-md mx-auto">
              Every certificate issued by HOGAAN Academy carries a unique 6-digit code. Enter your code below to view and verify your certificate.
            </p>
          </div>

          <form onSubmit={handleVerify} className="p-8 sm:p-10 space-y-6">
            <div className="space-y-2.5 max-w-md mx-auto">
              <label
                htmlFor="certificate-code-input"
                className="block text-xs font-black uppercase tracking-widest text-[#10223d] text-center"
              >
                Enter your code
              </label>
              <input
                id="certificate-code-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoComplete="off"
                value={code}
                onChange={handleCodeChange}
                placeholder="Enter your code"
                className="w-full px-6 py-4 bg-slate-50 focus:bg-white border-2 border-slate-200 focus:border-[#B932B8] rounded-2xl text-center text-2xl md:text-3xl font-black tracking-[0.35em] font-mono text-[#10223d] placeholder:text-slate-300 placeholder:tracking-normal placeholder:text-base placeholder:font-sans placeholder:font-bold outline-none transition-all"
              />
              <p className="text-[11px] font-bold text-slate-400 text-center">
                {code.length}/6 digits
              </p>
            </div>

            <div className="max-w-md mx-auto">
              <button
                type="submit"
                disabled={isChecking || !code.trim()}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white text-sm font-black uppercase tracking-widest shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center space-x-2"
              >
                {isChecking ? (
                  <>
                    <i className="fas fa-spinner animate-spin"></i>
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-shield-alt"></i>
                    <span>Verify</span>
                  </>
                )}
              </button>
            </div>

            {errorMessage && (
              <div className="max-w-md mx-auto p-4 rounded-2xl bg-red-50 border border-red-200 text-center animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                  <i className="fas fa-times-circle text-lg"></i>
                </div>
                <p className="text-base font-black text-red-700">{errorMessage}</p>
                <p className="text-xs font-medium text-red-500 mt-1">
                  Please check your 6-digit certificate code and try again.
                </p>
              </div>
            )}
          </form>
        </div>

        {/* Verified Certificate Display */}
        {verifiedCert && (
          <div className="mt-8 bg-white rounded-[32px] border border-emerald-200 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-emerald-600 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5">
                <i className="fas fa-check-circle text-lg"></i>
                <span className="text-xs font-black uppercase tracking-widest">
                  Verified Certificate • Code #{verifiedCert.code}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5"
                >
                  <i className="fas fa-print text-[11px]"></i>
                  <span>Print</span>
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              {verifiedCert.imageUrl ? (
                <div className="space-y-6">
                  <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-inner">
                    <img
                      src={verifiedCert.imageUrl}
                      alt={`Certificate for ${verifiedCert.studentName}`}
                      className="w-full max-h-[750px] object-contain mx-auto"
                    />
                  </div>

                  {/* Download for PNG & Download for PDF Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      disabled={downloadingFormat !== null}
                      onClick={handleDownloadPng}
                      className="w-full py-4 px-6 rounded-2xl bg-[#10223d] hover:bg-[#3084FB] text-white text-sm font-black uppercase tracking-wider shadow-lg transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center space-x-2.5"
                    >
                      <i className={`fas ${downloadingFormat === 'png' ? 'fa-spinner animate-spin' : 'fa-file-image'} text-base`}></i>
                      <span>{downloadingFormat === 'png' ? 'Preparing PNG...' : 'Download for PNG'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={downloadingFormat !== null}
                      onClick={handleDownloadPdf}
                      className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#B932B8] to-[#e83ce7] hover:from-[#a120a0] hover:to-[#B932B8] text-white text-sm font-black uppercase tracking-wider shadow-lg transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center space-x-2.5"
                    >
                      <i className={`fas ${downloadingFormat === 'pdf' ? 'fa-spinner animate-spin' : 'fa-file-pdf'} text-base`}></i>
                      <span>{downloadingFormat === 'pdf' ? 'Preparing PDF...' : 'Download for PDF'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Student Name</p>
                      <p className="text-sm font-black text-[#10223d] mt-1">{verifiedCert.studentName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Course</p>
                      <p className="text-sm font-black text-[#10223d] mt-1">
                        {verifiedCert.courseTitle}
                      </p>
                      {verifiedCert.level && (
                        <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                          Ref: {verifiedCert.level}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Date of Issue</p>
                      <p className="text-sm font-black text-[#10223d] mt-1">{verifiedCert.issueDate}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-4 border-double border-[#10223d] rounded-2xl p-8 sm:p-12 text-center bg-gradient-to-b from-white via-slate-50 to-purple-50/30 relative">
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-[#B932B8]">
                    HOGAAN English Language Academy
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-black text-[#10223d] mt-3">
                    Certificate of Achievement
                  </h2>
                  <p className="text-sm font-semibold text-slate-500 mt-5">This certifies that</p>
                  <p className="text-2xl sm:text-4xl font-black text-[#B932B8] mt-2 border-b-2 border-slate-200 pb-3 max-w-md mx-auto">
                    {verifiedCert.studentName}
                  </p>
                  <p className="text-sm font-semibold text-slate-600 mt-5">
                    has successfully completed
                  </p>
                  <p className="text-xl sm:text-2xl font-black text-[#10223d] mt-1">
                    {verifiedCert.courseTitle}
                  </p>
                  {verifiedCert.level && (
                    <p className="text-xs font-black uppercase tracking-widest text-[#3084FB] mt-1">
                      Level: {verifiedCert.level}
                    </p>
                  )}

                  <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-500">
                    <div className="text-left">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">Issue Date</p>
                      <p className="text-slate-800 font-black mt-0.5">{verifiedCert.issueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">Certificate Code</p>
                      <p className="text-slate-800 font-black font-mono tracking-widest mt-0.5">
                        {verifiedCert.code}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GetCertificate;
