import React, { useState, useEffect } from 'react';
import { Gender, RegistrationType, Student, StudentStatus } from '../types';
import { motion } from 'motion/react';

const zoomUpVariant = {
  hidden: { opacity: 0, scale: 0.94, y: 25 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
  }
};

interface StudentFormProps {
  onAdd: (student: Student) => void;
  isPublic?: boolean;
}

const COUNTRIES = [
  "Somalia", "Ethiopia", "Djibouti", "Kenya", "Uganda", "Sudan", "Tanzania",
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini",
  "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
  "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar",
  "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

const PAYMENT_METHODS = [
  'EVC Plus',
  'eDahab',
  'ZAAD',
  'Telebirr',
  'CBE Birr',
  'Bank Transfer'
] as const;

const compressReceiptImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
};

const StudentForm: React.FC<StudentFormProps> = ({ onAdd, isPublic = false }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    gender: Gender.MALE,
    birthDate: '',
    address: '',
    country: 'Somalia',
    registrationType: RegistrationType.PAID,
    amount: '',
    currency: 'USD' as 'USD' | 'ETB',
    paymentMethod: 'EVC Plus',
    paymentReference: '',
    paymentReceiptUrl: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [freeNotice, setFreeNotice] = useState(false);
  const [isUploadingReceipt, setIsUploadingReceipt] = useState(false);
  const [receiptFileName, setReceiptFileName] = useState('');

  useEffect(() => {
    if (formData.country === 'Ethiopia') {
      setFormData(prev => ({ ...prev, currency: 'ETB' }));
    } else if (formData.country === 'Somalia') {
      setFormData(prev => ({ ...prev, currency: 'USD' }));
    }
  }, [formData.country]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email address';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.birthDate) newErrors.birthDate = 'Date of birth is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.country) newErrors.country = 'Please select a country';

    if (formData.registrationType === RegistrationType.FREE) {
      newErrors.registrationType = 'Sorry the free courses are not available';
    }
    if (formData.registrationType === RegistrationType.PAID && !formData.amount.trim()) {
      newErrors.amount = 'Please enter the payment amount';
    }
    if (formData.registrationType === RegistrationType.PAID && !formData.paymentReference.trim()) {
      newErrors.paymentReference = 'Please enter the transaction ID or sender phone number';
    }
    if (isPublic && formData.registrationType === RegistrationType.PAID && !formData.paymentReceiptUrl) {
      newErrors.paymentReceiptUrl = 'Please upload a screenshot or photo of your payment receipt';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleReceiptChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors(prev => ({ ...prev, paymentReceiptUrl: 'Please upload a JPG, PNG, or WEBP image.' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, paymentReceiptUrl: 'Image size must be under 5MB.' }));
      return;
    }

    setIsUploadingReceipt(true);
    setErrors(prev => ({ ...prev, paymentReceiptUrl: '' }));
    try {
      const compressed = await compressReceiptImage(file);
      setFormData(prev => ({ ...prev, paymentReceiptUrl: compressed }));
      setReceiptFileName(file.name);
    } catch {
      setErrors(prev => ({ ...prev, paymentReceiptUrl: 'Could not read that image. Please try another photo.' }));
    } finally {
      setIsUploadingReceipt(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const newStudent: Student = {
        ...formData,
        id: Math.random().toString(36).slice(2, 11),
        registrationDate: new Date().toLocaleDateString('en-US'),
        amount: formData.registrationType === RegistrationType.PAID ? formData.amount : undefined,
        currency: formData.registrationType === RegistrationType.PAID ? formData.currency : undefined,
        paymentMethod: formData.registrationType === RegistrationType.PAID ? formData.paymentMethod : undefined,
        paymentReference: formData.registrationType === RegistrationType.PAID ? formData.paymentReference.trim() : undefined,
        paymentReceiptUrl: formData.registrationType === RegistrationType.PAID ? formData.paymentReceiptUrl || undefined : undefined,
        status: StudentStatus.PENDING
      };

      onAdd(newStudent);

      setFormData({
        fullName: '',
        email: '',
        phone: '',
        gender: Gender.MALE,
        birthDate: '',
        address: '',
        country: 'Somalia',
        registrationType: RegistrationType.PAID,
        amount: '',
        currency: 'USD',
        paymentMethod: 'EVC Plus',
        paymentReference: '',
        paymentReceiptUrl: ''
      });
      setReceiptFileName('');
      setErrors({});
      setIsSubmitting(false);

      if (!isPublic) {
        window.alert('Application submitted and waiting for payment verification!');
      }
    }, 800);
  };

  const getInputClass = (fieldName: string) => {
    const baseClass = "w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:border-transparent outline-none transition-all duration-200 text-slate-900 font-medium text-base placeholder:text-slate-400";
    const errorClass = errors[fieldName]
      ? "border-red-500 focus:ring-red-100 bg-red-50"
      : "border-slate-300 focus:ring-emerald-500 bg-white hover:border-slate-400";
    return `${baseClass} ${errorClass}`;
  };

  return (
    <motion.div
      className={`bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden ${isPublic ? 'max-w-3xl mx-auto my-8' : ''}`}
      variants={zoomUpVariant}
      initial="hidden"
      animate="visible"
    >
      <div className="bg-emerald-600 p-8 text-white">
        <div className="flex items-center space-x-3 mb-2">
          <div className="bg-white/20 p-2 rounded-lg">
            <i className="fas fa-id-card text-2xl"></i>
          </div>
          <h2 className="text-2xl font-bold">{isPublic ? 'Apply for Registration' : 'New Student Registration Form'}</h2>
        </div>
        <p className="text-emerald-100/80 text-sm font-medium">Your information is kept safe and confidential.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        <div className="space-y-4">
          <label className="block text-sm font-bold text-slate-700">Registration Type</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                setFormData({ ...formData, registrationType: RegistrationType.PAID });
                setFreeNotice(false);
                setErrors({ ...errors, amount: '', registrationType: '' });
              }}
              className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-300 ${
                formData.registrationType === RegistrationType.PAID
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-lg scale-[1.02]'
                  : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
              }`}
            >
              <i className="fas fa-money-bill-wave text-3xl mb-2"></i>
              <span className="font-black uppercase tracking-wider text-xs">Paid</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData({ ...formData, registrationType: RegistrationType.PAID });
                setFreeNotice(true);
              }}
              className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-slate-200 bg-slate-100 text-slate-400 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 transition-all duration-300 cursor-pointer relative"
            >
              <i className="fas fa-lock text-xs absolute top-3 right-3 text-amber-500"></i>
              <i className="fas fa-gift text-3xl mb-2"></i>
              <span className="font-black uppercase tracking-wider text-xs">Free</span>
            </button>
          </div>
          {freeNotice && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex items-center space-x-3 animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-200/70 text-amber-800 flex items-center justify-center shrink-0">
                <i className="fas fa-info-circle"></i>
              </div>
              <p className="text-sm font-black">Sorry the free courses are not available</p>
            </div>
          )}
        </div>

        {formData.registrationType === RegistrationType.PAID && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-500 p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Currency</label>
                <div className="flex bg-white p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, currency: 'USD' })}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${formData.currency === 'USD' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    USD ($)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, currency: 'ETB' })}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${formData.currency === 'ETB' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    ETB (Br)
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Payment Amount</label>
                <div className="relative">
                  <span className={`absolute left-4 top-1/2 -translate-y-1/2 font-bold ${errors.amount ? 'text-red-500' : 'text-emerald-600'}`}>
                    {formData.currency === 'USD' ? '$' : 'Br'}
                  </span>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className={`w-full pl-12 pr-4 py-2.5 rounded-xl border outline-none transition-all font-bold text-lg text-slate-900 ${
                      errors.amount
                        ? 'border-red-400 focus:ring-red-100 bg-white'
                        : 'border-slate-200 focus:ring-emerald-100 bg-white'
                    }`}
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>
            {errors.amount && <p className="text-xs font-bold text-red-600 flex items-center px-1"><i className="fas fa-exclamation-circle mr-1"></i> {errors.amount}</p>}

            {/* Payment Verification Details */}
            <div className="pt-4 border-t border-slate-200 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2 bg-[#10223d] text-white rounded-xl p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#B932B8] to-[#3084FB] flex items-center justify-center shrink-0">
                    <i className="fas fa-shield-alt text-sm"></i>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-purple-200">Payment Verification Required</p>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Send your course fee to <span className="font-bold text-white">+251906567134 / +251723723088</span>, then enter your transaction ID and upload your receipt screenshot below. Courses unlock after admin approval.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Payment Method</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = formData.paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method }))}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#10223d] text-white border-[#10223d] shadow-md'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Transaction ID / Reference / Sender Number
                </label>
                <input
                  type="text"
                  value={formData.paymentReference}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, paymentReference: e.target.value }));
                    if (errors.paymentReference) setErrors(prev => ({ ...prev, paymentReference: '' }));
                  }}
                  className={getInputClass('paymentReference')}
                  placeholder="e.g., TXN-8849201 or +25261..."
                />
                {errors.paymentReference && (
                  <p className="text-xs font-bold text-red-600 flex items-center px-1">
                    <i className="fas fa-exclamation-circle mr-1"></i> {errors.paymentReference}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Payment Receipt Screenshot {isPublic ? '(Required)' : '(Optional)'}
                </label>
                {formData.paymentReceiptUrl ? (
                  <div className="bg-white rounded-2xl border border-emerald-300 p-4 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={formData.paymentReceiptUrl}
                      alt="Payment receipt preview"
                      className="w-28 h-28 object-cover rounded-xl border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 text-center sm:text-left min-w-0">
                      <p className="text-xs font-black text-emerald-700 uppercase tracking-wider flex items-center justify-center sm:justify-start gap-1.5">
                        <i className="fas fa-check-circle"></i>
                        Receipt Uploaded
                      </p>
                      <p className="text-xs text-slate-500 font-medium truncate mt-1">
                        {receiptFileName || 'receipt-image.jpg'}
                      </p>
                      <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
                        <label className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors">
                          Change Photo
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleReceiptChange}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, paymentReceiptUrl: '' }));
                            setReceiptFileName('');
                          }}
                          className="px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold cursor-pointer transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <label className={`flex flex-col items-center justify-center w-full py-7 px-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                    errors.paymentReceiptUrl
                      ? 'border-red-400 bg-red-50/70'
                      : 'border-slate-300 bg-white hover:border-[#B932B8] hover:bg-purple-50/30'
                  }`}>
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-2.5">
                      <i className={`fas ${isUploadingReceipt ? 'fa-spinner animate-spin' : 'fa-cloud-upload-alt'} text-xl`}></i>
                    </div>
                    <p className="text-xs font-black text-slate-700">
                      {isUploadingReceipt ? 'Processing receipt image...' : 'Tap to upload payment receipt photo'}
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium mt-1">
                      JPG, PNG, or WEBP (max 5MB)
                    </p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleReceiptChange}
                      className="hidden"
                    />
                  </label>
                )}
                {errors.paymentReceiptUrl && (
                  <p className="text-xs font-bold text-red-600 flex items-center px-1">
                    <i className="fas fa-exclamation-circle mr-1"></i> {errors.paymentReceiptUrl}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Full Name</label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className={getInputClass('fullName')}
              placeholder="John Doe"
            />
            {errors.fullName && <p className="text-xs font-bold text-red-600">{errors.fullName}</p>}
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={getInputClass('email')}
              placeholder="student@example.com"
            />
            {errors.email && <p className="text-xs font-bold text-red-600">{errors.email}</p>}
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Country</label>
            <select
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className={getInputClass('country')}
            >
              {COUNTRIES.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Phone Number</label>
            <div className="relative">
              <i className="fas fa-phone absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`${getInputClass('phone')} pl-10`}
                placeholder="+252..."
              />
            </div>
            {errors.phone && <p className="text-xs font-bold text-red-600">{errors.phone}</p>}
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Date of Birth</label>
            <input
              type="date"
              value={formData.birthDate}
              onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
              className={getInputClass('birthDate')}
            />
            {errors.birthDate && <p className="text-xs font-bold text-red-600">{errors.birthDate}</p>}
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Gender</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
              className={getInputClass('gender')}
            >
              <option value={Gender.MALE}>Male</option>
              <option value={Gender.FEMALE}>Female</option>
            </select>
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="block text-sm font-bold text-slate-700">Address</label>
            <textarea
              rows={3}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className={getInputClass('address')}
              placeholder="City, District, Street..."
            />
            {errors.address && <p className="text-xs font-bold text-red-600">{errors.address}</p>}
          </div>
        </div>

        <div className="flex justify-end pt-6">
          <button
            disabled={isSubmitting}
            type="submit"
            className="w-full md:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 px-12 rounded-2xl transition-all shadow-xl active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-3"
          >
            {isSubmitting ? (
              <>
                <i className="fas fa-circle-notch fa-spin"></i>
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane"></i>
                <span>{isPublic ? 'Submit Registration' : 'Register Student'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default StudentForm;
