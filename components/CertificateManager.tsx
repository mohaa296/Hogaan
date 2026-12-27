import React, { useState, useRef } from 'react';
import { CertificateRecord } from '../types';

interface CertificateManagerProps {
  certificates: CertificateRecord[];
  adminToken?: string;
  onAddCertificate: (cert: CertificateRecord) => void;
  onDeleteCertificate: (id: string) => void;
}

const LEVELS = [
  'Beginner (A1)',
  'Elementary (A2)',
  'Intermediate (B1)',
  'Upper Intermediate (B2)',
  'Advanced (C1)',
  'Proficiency (C2)'
];

const CertificateManager: React.FC<CertificateManagerProps> = ({
  certificates,
  adminToken = '',
  onAddCertificate,
  onDeleteCertificate
}) => {
  const [code, setCode] = useState('');
  const [studentName, setStudentName] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [level, setLevel] = useState('');
  const [issueDate, setIssueDate] = useState(() => new Date().toLocaleDateString('en-US'));
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateUniqueCode = () => {
    let candidate = '';
    for (let i = 0; i < 20; i++) {
      candidate = String(Math.floor(100000 + Math.random() * 900000));
      if (!certificates.some(c => c.code === candidate)) break;
    }
    setCode(candidate);
    setFormError('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFormError('Certificate image must be smaller than 4MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
      setFormError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const cleanCode = code.trim();
    const cleanName = studentName.trim();
    const cleanCourse = courseTitle.trim();

    if (!/^\d{6}$/.test(cleanCode)) {
      setFormError('Please enter a valid 6-digit certificate code.');
      return;
    }
    if (!cleanName || !cleanCourse) {
      setFormError('Student name and course title are required.');
      return;
    }
    if (certificates.some(c => c.code === cleanCode)) {
      setFormError(`Code ${cleanCode} is already assigned to another certificate.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/certificates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {})
        },
        body: JSON.stringify({
          code: cleanCode,
          studentName: cleanName,
          courseTitle: cleanCourse,
          level,
          issueDate: issueDate.trim() || new Date().toLocaleDateString('en-US'),
          imageUrl
        })
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data?.error || 'Could not publish certificate.');
        return;
      }

      onAddCertificate(data);
      setFormSuccess(`Certificate #${data.code} published for ${data.studentName}.`);
      setCode('');
      setStudentName('');
      setCourseTitle('');
      setLevel('');
      setImageUrl(undefined);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      setFormError('Network error while publishing certificate.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (cert: CertificateRecord) => {
    if (!window.confirm(`Delete certificate #${cert.code} for ${cert.studentName}?`)) return;
    try {
      const res = await fetch(`/api/certificates/${cert.id}`, {
        method: 'DELETE',
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined
      });
      if (!res.ok) return;
      onDeleteCertificate(cert.id);
    } catch {
      setFormError('Could not delete certificate right now.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-[#10223d]">Certificates</h1>
        <p className="text-slate-500 font-medium text-sm mt-1">
          Publish official HOGAAN Academy certificates with unique 6-digit verification codes.
        </p>
      </div>

      {/* Add Certificate Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <h2 className="text-lg font-black text-[#10223d] flex items-center space-x-2">
          <i className="fas fa-plus-circle text-[#B932B8]"></i>
          <span>Publish New Certificate</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600">
              6-Digit Code *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="e.g. 482910"
                className="flex-1 px-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#B932B8] rounded-xl font-mono font-bold tracking-widest text-slate-900 outline-none"
              />
              <button
                type="button"
                onClick={generateUniqueCode}
                className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-[#B932B8] border border-slate-200 text-xs font-black uppercase tracking-wider transition-all shrink-0"
              >
                Generate
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600">
              Student Full Name *
            </label>
            <input
              type="text"
              required
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter student name"
              className="w-full px-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#B932B8] rounded-xl text-sm font-semibold text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600">
              Course Title *
            </label>
            <input
              type="text"
              required
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="e.g. English Grammar"
              className="w-full px-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#B932B8] rounded-xl text-sm font-semibold text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600">
              CEFR Level (Optional)
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#B932B8] rounded-xl text-sm font-semibold text-slate-900 outline-none"
            >
              <option value="">Select level...</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600">
              Issue Date
            </label>
            <input
              type="text"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              placeholder="MM/DD/YYYY"
              className="w-full px-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#B932B8] rounded-xl text-sm font-semibold text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600">
              Certificate Image (Optional)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600"
            />
          </div>
        </div>

        {imageUrl && (
          <div className="flex items-center space-x-4 p-3 rounded-2xl bg-slate-50 border border-slate-200 max-w-md">
            <img src={imageUrl} alt="Certificate preview" className="w-16 h-12 object-cover rounded-lg border" />
            <span className="text-xs font-bold text-slate-700 flex-1">Certificate image ready</span>
            <button
              type="button"
              onClick={() => {
                setImageUrl(undefined);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="text-xs font-bold text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
        )}

        {formError && (
          <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-4 py-2.5 rounded-xl">
            {formError}
          </p>
        )}

        {formSuccess && (
          <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
            {formSuccess}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white text-xs font-black uppercase tracking-widest shadow-md transition-all active:scale-95 disabled:opacity-50"
        >
          {isSubmitting ? 'Publishing...' : 'Publish Certificate'}
        </button>
      </form>

      {/* Published Certificates List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#10223d]">
            Published Certificates ({certificates.length})
          </h2>
        </div>

        {certificates.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 text-slate-300 flex items-center justify-center">
              <i className="fas fa-certificate text-2xl"></i>
            </div>
            <p className="text-sm font-black text-slate-700">No certificates published yet</p>
            <p className="text-xs font-medium text-slate-400">
              Publish a certificate above with a unique 6-digit code so students can verify it from Get Certificate.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-500">
                <tr>
                  <th className="px-6 py-3">Code</th>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-6 py-3">Course</th>
                  <th className="px-6 py-3">Issue Date</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-mono font-black text-[#B932B8] tracking-widest">
                      {cert.code}
                    </td>
                    <td className="px-6 py-4 font-bold text-[#10223d]">{cert.studentName}</td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {cert.courseTitle}
                      {cert.level ? <span className="text-xs text-slate-400 ml-1">({cert.level})</span> : null}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs font-bold">{cert.issueDate}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(cert)}
                        className="text-xs font-bold text-red-600 hover:text-red-800 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-all"
                      >
                        <i className="fas fa-trash mr-1"></i>Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CertificateManager;
