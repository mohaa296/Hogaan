import React, { useState } from 'react';
import { Student, Course, CertificateRecord } from '../types';
import StudentChat from './StudentChat';
import CourseFinalExamModal from './CourseFinalExamModal';
import { ENGLISH_LESSONS_MAP, ENGLISH_LEVELS, INITIAL_ENGLISH_QA, LessonItem } from '../data/englishCurriculum';
import { downloadCertificatePdf, downloadCertificatePng } from '../utils/certificateRenderer';

interface CoursesProps {
  student: Student;
  courses: Course[];
  certificates?: CertificateRecord[];
  onCertificateIssued?: (cert: CertificateRecord) => void;
  onBack: () => void;
  onRegisterRedirect?: () => void;
  onLoginRedirect?: () => void;
}

const p = {
  personal_info: "Personal Information",
  full_name: "Full Name",
  email: "Email Address",
  phone: "Phone Number",
  gender: "Gender",
  birth_date: "Date of Birth",
  address: "Address",
  country: "Country",
  reg_details: "Enrollment & Fee Details",
  reg_date: "Registration Date",
  reg_type: "Registration Type",
  status: "Application Status",
  amount: "Amount Paid",
  student_id: "Student ID Code",
  active_admitted: "Approved Active Student",
  badge_tooltip: "You are a verified, official student in our learning system.",
  id_card_title: "STUDENT IDENTIFICATION CARD",
  print_card: "Print ID Card",
  academic_status: "Academic Status",
  active_year: "Academic Year: 2026/2027",
  male: "Male",
  female: "Female",
  paid: "Paid",
  free: "Free",
  copied: "ID Copied!",
  download_desc: "This card is the official student identification for HOGAAN."
};

const isPaidStudent = (regType?: string) => regType === 'Lacag ah' || regType === 'Paid';
const formatGender = (gender?: string) => (gender === 'Lab' || gender === 'Labood' || gender === 'Male' ? p.male : p.female);

const Courses: React.FC<CoursesProps> = ({
  student,
  courses,
  certificates = [],
  onCertificateIssued,
  onBack,
  onRegisterRedirect,
  onLoginRedirect
}) => {
  const [activeTab, setActiveTab] = useState<'courses' | 'chat' | 'profile' | 'verify'>('courses');
  const [copied, setCopied] = useState(false);
  const [showFinalExam, setShowFinalExam] = useState(false);
  const [localCerts, setLocalCerts] = useState<CertificateRecord[]>([]);
  const [downloadingCertId, setDownloadingCertId] = useState<string | null>(null);

  // Verification Form states
  const [verifyName, setVerifyName] = useState(student.fullName || '');
  const [verifyPhone, setVerifyPhone] = useState(student.phone || '');
  const [verifyCity, setVerifyCity] = useState(student.address || '');
  const [verifyCountry, setVerifyCountry] = useState(student.country || 'Ethiopia');
  const [verifyIdType, setVerifyIdType] = useState<'' | 'National ID' | 'Passport' | 'Government ID'>('');
  const [verifyIdNumber, setVerifyIdNumber] = useState('');
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [isVerifyingLoading, setIsVerifyingLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  // Player & Interactive View States
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [playerTab, setPlayerTab] = useState<'summary' | 'quiz' | 'qa' | 'resources'>('summary');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [completedLessons, setCompletedLessons] = useState<Record<string, number[]>>(() => {
    try {
      const saved = localStorage.getItem('hogaan_learning_progress');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  
  // Custom Questions submitted in active course player
  const [questionsByCourse, setQuestionsByCourse] = useState<Record<string, { id: string; user: string; text: string; time: string; answer?: string }[]>>(INITIAL_ENGLISH_QA);
  const [newQuestionText, setNewQuestionText] = useState("");

  const toggleLessonComplete = (courseId: string, lessonIdx: number) => {
    setCompletedLessons(prev => {
      const existing = prev[courseId] || [];
      const updated = existing.includes(lessonIdx)
        ? existing.filter(i => i !== lessonIdx)
        : [...existing, lessonIdx];
      const next = { ...prev, [courseId]: updated };
      try {
        localStorage.setItem('hogaan_learning_progress', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const getCourseProgressPercent = (courseId: string, courseTitle: string) => {
    const total = getLessonsList(courseId, courseTitle).length;
    if (total === 0) return 0;
    const done = (completedLessons[courseId] || []).filter(i => i < total).length;
    return Math.round((done / total) * 100);
  };

  const getLessonsList = (courseId: string, courseTitle: string): LessonItem[] => {
    return ENGLISH_LESSONS_MAP[courseId] || [
      { 
        title: `Lesson 1: Introduction to ${courseTitle}`, 
        duration: "15:00",
        level: "Beginner (A1)",
        summary: `Core English introduction to ${courseTitle} with clear explanations and everyday examples.`,
        explanation: `This lesson introduces the key English rules and vocabulary you need for ${courseTitle}. Read the examples aloud and complete the short quiz to check your understanding.`,
        examples: [
          { label: "Example", english: `I am practicing ${courseTitle} every day.` }
        ],
        quiz: [
          {
            id: `${courseId}-q1`,
            question: "What is the best way to improve your English steadily?",
            options: ["Practice daily with reading, listening, and speaking", "Never speak aloud", "Study once a year", "Skip exercises"],
            correctIndex: 0,
            explanation: "Consistent daily practice builds lasting English fluency."
          }
        ],
        materials: [{ name: "English_Lesson_1_Notes.pdf", size: "900 KB" }]
      },
      { 
        title: `Lesson 2: Practical Exercises for ${courseTitle}`, 
        duration: "18:30",
        level: "Intermediate (B1)",
        summary: `Apply ${courseTitle} in practical English sentences and real conversations.`,
        explanation: `Practice using ${courseTitle} actively in speaking and writing. Review each example carefully and test yourself with the quiz below.`,
        examples: [
          { label: "Practice", english: `Can you explain this ${courseTitle} rule with another example?` }
        ],
        quiz: [
          {
            id: `${courseId}-q2`,
            question: "Which sentence politely asks for another example?",
            options: ["Give example.", "Can you explain this with another example, please?", "More now.", "Say again."],
            correctIndex: 1,
            explanation: 'Using "Can you ... please?" is polite and clear.'
          }
        ],
        materials: [{ name: "Practice_Exercises.pdf", size: "1.1 MB" }]
      }
    ];
  };

  const handlePostQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim() || !selectedCourse) return;
    
    const cId = selectedCourse.id;
    const newQ = {
      id: "q_user_" + Date.now(),
      user: student.fullName,
      text: newQuestionText.trim(),
      time: "Just now",
      answer: "Thank you for your question! An instructor will reply here soon."
    };

    setQuestionsByCourse(prev => ({
      ...prev,
      [cId]: [newQ, ...(prev[cId] || [])]
    }));
    setNewQuestionText("");
  };

  // Timer simulation when video is playing
  React.useEffect(() => {
    let interval: any;
    if (isVideoPlaying) {
      interval = setInterval(() => {
        setVideoProgress(prev => {
          if (prev >= 100) {
            setIsVideoPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isVideoPlaying]);

  // User initials for avatar representation
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 print:p-0 print:bg-white">
      <div className="max-w-6xl mx-auto space-y-10 print:space-y-0">
        {/* Header - Hidden during print */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
          <div className="flex items-center space-x-4 animate-in slide-in-from-left-4 duration-300">
            <button onClick={onBack} className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-600 hover:bg-[#B932B8] hover:text-white transition-all active:scale-90 duration-150" title="Go Back">
              <i className="fas fa-arrow-left"></i>
            </button>
            <div>
              <h1 className="text-3xl font-black text-slate-900">Your Courses</h1>
              <p className="text-slate-500 font-medium">Welcome, <span className="text-[#B932B8] font-bold">{student.fullName}</span></p>
            </div>
          </div>
          <div className={`flex items-center space-x-3 bg-white px-6 py-3 rounded-2xl shadow-sm border transition-all duration-300 ${isVerified ? 'border-amber-300 bg-amber-500/5' : 'border-slate-200'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${isVerified ? 'bg-amber-500/10 text-amber-600 animate-pulse' : 'bg-purple-500/10 text-[#B932B8]'}`}>
              <i className={`fas ${isVerified ? 'fa-award text-base' : 'fa-certificate text-sm'}`}></i>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Status</p>
              <p className={`text-sm font-bold transition-colors duration-300 ${isVerified ? 'text-amber-600' : 'text-[#B932B8]'}`}>
                {isVerified ? 'VERIFIED MEMBER' : 'Active Student'}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Selection Switcher - Hidden during print */}
        <div className="flex space-x-6 border-b border-slate-200 pb-1 print:hidden">
          <button 
            id="tab-courses-btn"
            onClick={() => setActiveTab('courses')}
            className={`pb-3.5 text-xs md:text-sm font-black uppercase tracking-widest border-b-2 transition-all flex items-center space-x-2 ${
              activeTab === 'courses' ? 'border-[#B932B8] text-[#B932B8]' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <i className="fas fa-graduation-cap"></i>
            <span>Courses</span>
          </button>
          <button 
            id="tab-chat-btn"
            onClick={() => setActiveTab('chat')}
            className={`pb-3.5 text-xs md:text-sm font-black uppercase tracking-widest border-b-2 transition-all flex items-center space-x-2 relative ${
              activeTab === 'chat' ? 'border-[#B932B8] text-[#B932B8]' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <i className="fas fa-comments"></i>
            <span>Chat Group</span>
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping absolute -top-1 right-0"></span>
          </button>
          <button 
            id="tab-profile-btn"
            onClick={() => setActiveTab('profile')}
            className={`pb-3.5 text-xs md:text-sm font-black uppercase tracking-widest border-b-2 transition-all flex items-center space-x-2 ${
              activeTab === 'profile' ? 'border-[#B932B8] text-[#B932B8]' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <i className="fas fa-user-circle"></i>
            <span>My Profile</span>
          </button>
          <button 
            id="tab-verify-btn"
            onClick={() => setActiveTab('verify')}
            className={`pb-3.5 text-xs md:text-sm font-black uppercase tracking-widest border-b-2 transition-all flex items-center space-x-2 relative ${
              activeTab === 'verify' ? 'border-[#B932B8] text-[#B932B8]' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <i className="fas fa-user-check"></i>
            <span>Verify Account</span>
            {!isVerified && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-slate-50"></span>
            )}
          </button>
        </div>

        {activeTab === 'courses' && (
          <div className="animate-in fade-in duration-300">
            {selectedCourse ? (
              /* INTERACTIVE COURSE PLAYER MODE */
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={() => {
                        setSelectedCourse(null);
                        setIsVideoPlaying(false);
                        setVideoProgress(0);
                      }}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-[#B932B8] hover:text-white transition-all text-slate-800 text-xs font-black uppercase tracking-widest rounded-xl active:scale-95 flex items-center space-x-2"
                    >
                      <i className="fas fa-arrow-left"></i>
                      <span>Back to Courses</span>
                    </button>
                    <div className="h-6 w-[1px] bg-slate-200 hidden sm:block"></div>
                    <div>
                      <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                        <span>{selectedCourse.title}</span>
                        <span className="text-[9px] bg-[#B932B8]/10 text-[#B932B8] px-2 py-0.5 rounded-md">{selectedCourse.level}</span>
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">Instructor: <span className="font-bold text-[#B932B8]">{selectedCourse.teacher}</span></p>
                    </div>
                  </div>

                  {isVerified && (
                    <span className="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[10px] font-black px-4 py-2 rounded-2xl flex items-center gap-1.5 shadow-md">
                      <i className="fas fa-crown"></i>
                      <span>VERIFIED VIP PASS ACTIVE</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-8 space-y-6">
                    {/* Interactive Video Box */}
                    <div className="relative aspect-video rounded-3xl bg-slate-950 border border-slate-900 shadow-2xl overflow-hidden group">
                      {selectedCourse.thumbnail ? (
                        <img 
                          src={selectedCourse.thumbnail} 
                          alt="Video Cover" 
                          className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm brightness-50"
                        />
                      ) : (
                        <div className={`absolute inset-0 w-full h-full ${selectedCourse.color} opacity-10 blur-md`}></div>
                      )}

                      {isVideoPlaying ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 space-y-4">
                          <div className="flex items-end justify-center space-x-1.5 h-16">
                            <span className="w-1.5 bg-[#B932B8] rounded z-10 animate-[pulse_1.2s_infinite]"></span>
                            <span className="w-1.5 bg-[#B932B8] rounded z-10 animate-[pulse_0.8s_infinite] delay-100" style={{ height: '70%' }}></span>
                            <span className="w-1.5 bg-purple-500 rounded z-10 animate-[pulse_1.5s_infinite] delay-200" style={{ height: '100%' }}></span>
                            <span className="w-1.5 bg-[#B932B8] rounded z-10 animate-[pulse_1s_infinite] delay-300" style={{ height: '40%' }}></span>
                            <span className="w-1.5 bg-pink-500 rounded z-10 animate-[pulse_1.3s_infinite] delay-150" style={{ height: '80%' }}></span>
                          </div>
                          
                          <div className="text-center space-y-1 z-10">
                            <h4 className="text-white text-xs md:text-sm font-black uppercase tracking-wider">Streaming Lesson Video</h4>
                            <p className="text-purple-300/80 text-[10px] font-mono leading-none">PLAYING LESSON {activeLessonIndex + 1}...</p>
                          </div>

                          <button 
                            onClick={() => setIsVideoPlaying(false)}
                            className="absolute inset-0 w-full h-full bg-black/0 hover:bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                          >
                            <span className="w-16 h-16 rounded-full bg-white text-slate-900 flex items-center justify-center text-xl shadow-2xl transform active:scale-90 transition-transform">
                              <i className="fas fa-pause"></i>
                            </span>
                          </button>
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 space-y-6 text-center z-10 backdrop-blur-sm bg-black/40">
                          <button 
                            onClick={() => setIsVideoPlaying(true)}
                            className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#B932B8] to-purple-500 hover:from-purple-600 hover:to-pink-500 text-white flex items-center justify-center text-2xl shadow-2xl relative border-4 border-white/20 hover:scale-110 active:scale-90 duration-300 group"
                          >
                            <i className="fas fa-play ml-1"></i>
                            <span className="absolute -inset-2 rounded-full border border-purple-400/50 animate-ping"></span>
                          </button>

                          <div className="max-w-md space-y-2">
                            <span className="bg-purple-500/20 text-purple-200 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-purple-500/30">
                              Lesson {activeLessonIndex + 1} ({getLessonsList(selectedCourse.id, selectedCourse.title)[activeLessonIndex]?.duration})
                            </span>
                            <h3 className="text-white font-black text-sm md:text-base leading-snug">
                              {getLessonsList(selectedCourse.id, selectedCourse.title)[activeLessonIndex]?.title}
                            </h3>
                            <p className="text-slate-400 text-[11px] leading-relaxed">
                              Click the play button in the center to start or resume this lesson.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 flex flex-col space-y-2 z-20">
                        <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden cursor-pointer" onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const clickX = e.clientX - rect.left;
                          const width = rect.width;
                          setVideoProgress(Math.floor((clickX / width) * 100));
                        }}>
                          <div 
                            className="h-full bg-gradient-to-r from-[#B932B8] to-pink-500 rounded-full transition-all duration-300"
                            style={{ width: `${videoProgress}%` }}
                          ></div>
                        </div>

                        <div className="flex items-center justify-between text-white text-xs">
                          <div className="flex items-center space-x-3">
                            <button 
                              onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all text-sm"
                            >
                              <i className={`fas ${isVideoPlaying ? 'fa-pause' : 'fa-play ml-0.5'}`}></i>
                            </button>
                            <span className="font-mono text-[11px] text-slate-300">
                              0:{videoProgress < 10 ? '0' + videoProgress : videoProgress} / {getLessonsList(selectedCourse.id, selectedCourse.title)[activeLessonIndex]?.duration || "15:00"}
                            </span>
                          </div>

                          <div className="flex items-center space-x-4 text-slate-300">
                            <button className="hover:text-white transition-all">
                              <i className="fas fa-volume-up"></i>
                            </button>
                            <div className="w-16 h-1 bg-white/30 rounded-full overflow-hidden relative hidden sm:block">
                              <div className="absolute left-0 top-0 bottom-0 w-4/5 bg-white"></div>
                            </div>
                            <span className="text-[10px] font-extrabold uppercase bg-white/20 px-1.5 py-0.5 rounded border border-white/25">1080p HD</span>
                            <button className="hover:text-white transition-all" onClick={() => window.alert("Fullscreen preview mode is active in the lesson player.")}>
                              <i className="fas fa-expand"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Meta Tabs Switcher */}
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                      <div className="flex border-b border-slate-150">
                        {[
                          { id: 'summary', name: 'Lesson & Notes', icon: 'fa-align-left' },
                          { id: 'quiz', name: 'Practice & Quiz', icon: 'fa-check-circle' },
                          { id: 'qa', name: 'Q&A', icon: 'fa-question-circle' },
                          { id: 'resources', name: 'Resources', icon: 'fa-download' }
                        ].map((tb) => (
                          <button
                            key={tb.id}
                            onClick={() => setPlayerTab(tb.id as any)}
                            className={`flex-1 py-4 text-xs font-black uppercase tracking-wider text-center border-b-2 transition-all flex items-center justify-center space-x-2 ${
                              playerTab === tb.id ? 'border-[#B932B8] text-[#B932B8] bg-slate-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                          >
                            <i className={`fas ${tb.icon}`}></i>
                            <span className="hidden sm:inline">{tb.name}</span>
                          </button>
                        ))}
                      </div>

                      <div className="p-6">
                        {/* Tab 1: Full English Lesson Content */}
                        {playerTab === 'summary' && (() => {
                          const currentLesson = getLessonsList(selectedCourse.id, selectedCourse.title)[activeLessonIndex];
                          if (!currentLesson) return null;
                          const isCompleted = (completedLessons[selectedCourse.id] || []).includes(activeLessonIndex);
                          return (
                            <div className="space-y-5 animate-in fade-in duration-200 text-left">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-[#B932B8] bg-purple-50 px-2.5 py-1 rounded-full">
                                    {currentLesson.level}
                                  </span>
                                  <h4 className="font-black text-slate-950 text-base mt-2">{currentLesson.title}</h4>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => toggleLessonComplete(selectedCourse.id, activeLessonIndex)}
                                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center space-x-2 ${
                                    isCompleted
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-slate-900 text-white hover:bg-[#B932B8]'
                                  }`}
                                >
                                  <i className={`fas ${isCompleted ? 'fa-check-double' : 'fa-check'}`}></i>
                                  <span>{isCompleted ? 'Completed' : 'Mark as Complete'}</span>
                                </button>
                              </div>

                              <p className="text-xs text-slate-600 leading-relaxed font-semibold bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                {currentLesson.summary}
                              </p>

                              {/* Clear Explanation */}
                              <div className="space-y-2">
                                <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                  <i className="fas fa-book-open text-[#B932B8]"></i>
                                  Explanation
                                </h5>
                                <p className="text-xs text-slate-700 leading-relaxed bg-purple-50/40 p-4 rounded-2xl border border-purple-100">
                                  {currentLesson.explanation}
                                </p>
                              </div>

                              {/* Pronunciation Tip */}
                              {currentLesson.pronunciationTip && (
                                <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 space-y-1">
                                  <h5 className="text-[11px] font-black text-[#3084FB] uppercase tracking-wider flex items-center gap-2">
                                    <i className="fas fa-volume-up"></i>
                                    Pronunciation Tip
                                  </h5>
                                  <p className="text-xs text-slate-700 font-medium">{currentLesson.pronunciationTip}</p>
                                </div>
                              )}

                              {/* Practical Examples */}
                              {currentLesson.examples && currentLesson.examples.length > 0 && (
                                <div className="space-y-2">
                                  <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fas fa-lightbulb text-amber-500"></i>
                                    Practical Examples
                                  </h5>
                                  <div className="space-y-2">
                                    {currentLesson.examples.map((ex, i) => (
                                      <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-[#3084FB]">{ex.label}</span>
                                        <p className="text-xs font-bold text-slate-900">{ex.english}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Key Vocabulary & Definitions */}
                              {currentLesson.vocabulary && currentLesson.vocabulary.length > 0 && (
                                <div className="space-y-2">
                                  <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fas fa-language text-emerald-600"></i>
                                    Key Vocabulary & Definitions
                                  </h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {currentLesson.vocabulary.map((v, i) => (
                                      <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-black text-slate-900">{v.word}</span>
                                          <span className="text-[9px] font-bold uppercase text-[#B932B8] bg-purple-50 px-2 py-0.5 rounded-full">{v.pos}</span>
                                        </div>
                                        <p className="text-[11px] font-bold text-emerald-700">{v.meaning}</p>
                                        <p className="text-[11px] text-slate-500 italic">"{v.example}"</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Conversation Dialogue */}
                              {currentLesson.dialogue && currentLesson.dialogue.length > 0 && (
                                <div className="space-y-2">
                                  <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fas fa-comments text-indigo-500"></i>
                                    Practical Conversation
                                  </h5>
                                  <div className="space-y-2">
                                    {currentLesson.dialogue.map((line, i) => (
                                      <div key={i} className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-3.5 space-y-0.5">
                                        <span className="text-[10px] font-black uppercase text-indigo-600">{line.speaker}</span>
                                        <p className="text-xs font-bold text-slate-900">{line.english}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Reading Passage */}
                              {currentLesson.readingPassage && (
                                <div className="space-y-2">
                                  <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fas fa-file-alt text-[#3084FB]"></i>
                                    Reading Passage
                                  </h5>
                                  <div className="bg-slate-50 border-l-4 border-[#3084FB] p-4 rounded-2xl text-xs text-slate-800 leading-relaxed font-medium">
                                    {currentLesson.readingPassage}
                                  </div>
                                </div>
                              )}

                              {/* Listening Script */}
                              {currentLesson.listeningTranscript && (
                                <div className="space-y-2">
                                  <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fas fa-headphones text-teal-600"></i>
                                    Listening Script
                                  </h5>
                                  <div className="bg-teal-50/50 border border-teal-100 p-4 rounded-2xl text-xs text-slate-800 leading-relaxed italic">
                                    {currentLesson.listeningTranscript}
                                  </div>
                                </div>
                              )}

                              {/* Writing Prompt & Model Answer */}
                              {currentLesson.writingPrompt && (
                                <div className="space-y-3 bg-rose-50/40 border border-rose-100 p-4 rounded-2xl">
                                  <h5 className="text-xs font-black text-rose-600 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fas fa-pen-nib"></i>
                                    Writing Practice
                                  </h5>
                                  <p className="text-xs text-slate-800 font-bold">{currentLesson.writingPrompt}</p>
                                  {currentLesson.modelAnswer && (
                                    <div className="space-y-2">
                                      <button
                                        type="button"
                                        onClick={() => setShowModelAnswer(prev => !prev)}
                                        className="text-[10px] font-black uppercase tracking-wider text-[#B932B8] hover:underline"
                                      >
                                        {showModelAnswer ? 'Hide Model Answer' : 'Show Model Answer'}
                                      </button>
                                      {showModelAnswer && (
                                        <p className="text-xs text-slate-700 whitespace-pre-line bg-white border border-rose-100 rounded-xl p-3 leading-relaxed">
                                          {currentLesson.modelAnswer}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Tab 2: Interactive English Exercises & Quiz */}
                        {playerTab === 'quiz' && (() => {
                          const currentLesson = getLessonsList(selectedCourse.id, selectedCourse.title)[activeLessonIndex];
                          const quizItems = currentLesson?.quiz || [];
                          const answeredCount = quizItems.filter(q => quizAnswers[q.id] !== undefined).length;
                          const correctCount = quizItems.filter(q => quizAnswers[q.id] === q.correctIndex).length;
                          return (
                            <div className="space-y-5 animate-in fade-in duration-200 text-left">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <h4 className="font-black text-slate-950 text-base">Interactive Quiz & Exercises</h4>
                                  <p className="text-[11px] text-slate-500 font-medium">Choose the correct answer to see the explanation and track your score.</p>
                                </div>
                                {quizItems.length > 0 && (
                                  <span className="text-[10px] font-black uppercase tracking-wider bg-purple-50 text-[#B932B8] px-3 py-1.5 rounded-full">
                                    Score: {correctCount} / {quizItems.length}
                                  </span>
                                )}
                              </div>

                              {quizItems.length === 0 ? (
                                <p className="text-xs text-slate-400">No quiz questions for this lesson yet.</p>
                              ) : (
                                <div className="space-y-4">
                                  {quizItems.map((q, qIdx) => {
                                    const selectedOpt = quizAnswers[q.id];
                                    const isAnswered = selectedOpt !== undefined;
                                    const isCorrect = selectedOpt === q.correctIndex;
                                    return (
                                      <div key={q.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                                        <p className="text-xs font-black text-slate-900">
                                          {qIdx + 1}. {q.question}
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                          {q.options.map((opt, optIdx) => {
                                            const chosen = selectedOpt === optIdx;
                                            let btnStyle = 'bg-white border-slate-200 text-slate-700 hover:border-[#B932B8]';
                                            if (isAnswered) {
                                              if (optIdx === q.correctIndex) {
                                                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-800';
                                              } else if (chosen) {
                                                btnStyle = 'bg-red-50 border-red-400 text-red-700';
                                              } else {
                                                btnStyle = 'bg-white border-slate-200 text-slate-400';
                                              }
                                            }
                                            return (
                                              <button
                                                key={optIdx}
                                                type="button"
                                                onClick={() => setQuizAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                                                className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${btnStyle}`}
                                              >
                                                {opt}
                                              </button>
                                            );
                                          })}
                                        </div>
                                        {isAnswered && (
                                          <div className={`text-[11px] font-medium p-3 rounded-xl ${isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                                            <span className="font-black mr-1">{isCorrect ? 'Correct:' : 'Explanation:'}</span>
                                            {q.explanation}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}

                                  {answeredCount > 0 && (
                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setQuizAnswers(prev => {
                                            const next = { ...prev };
                                            quizItems.forEach(q => { delete next[q.id]; });
                                            return next;
                                          });
                                        }}
                                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                                      >
                                        Retry Quiz
                                      </button>
                                      {answeredCount === quizItems.length && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (!(completedLessons[selectedCourse.id] || []).includes(activeLessonIndex)) {
                                              toggleLessonComplete(selectedCourse.id, activeLessonIndex);
                                            }
                                          }}
                                          className="px-5 py-2 bg-[#B932B8] hover:bg-[#9e229d] text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                                        >
                                          {(completedLessons[selectedCourse.id] || []).includes(activeLessonIndex) ? 'Lesson Completed ✓' : 'Save Progress'}
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Tab 3: Q&A Forum */}
                        {playerTab === 'qa' && (
                          <div className="space-y-6 animate-in fade-in duration-200">
                            <h4 className="font-black text-slate-950 text-base">Ask the Instructor a Question:</h4>
                            
                            <form onSubmit={handlePostQuestion} className="flex gap-3">
                              <input 
                                required
                                value={newQuestionText}
                                onChange={(e) => setNewQuestionText(e.target.value)}
                                type="text" 
                                placeholder="Write your question about this lesson here..."
                                className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 focus:bg-white text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#B932B8] focus:border-transparent outline-none transition-all text-slate-900 font-medium font-sans"
                              />
                              <button
                                type="submit"
                                className="px-5 bg-slate-950 hover:bg-[#B932B8] text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all active:scale-95 shrink-0"
                              >
                                Send
                              </button>
                            </form>

                            <div className="space-y-4 border-t border-slate-100 pt-5">
                              {(questionsByCourse[selectedCourse.id] || []).length > 0 ? (
                                (questionsByCourse[selectedCourse.id] || []).map((q) => (
                                  <div key={q.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
                                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                                      <span className="text-[#B932B8] uppercase">{q.user}</span>
                                      <span>{q.time}</span>
                                    </div>
                                    <p className="text-xs text-slate-800 font-bold">{q.text}</p>
                                    {q.answer && (
                                      <div className="bg-white p-3 rounded-xl border border-slate-200/60 flex items-start space-x-2">
                                        <div className="w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center text-[8px] font-bold uppercase shrink-0">I</div>
                                        <div>
                                          <p className="text-[10px] font-black text-[#B932B8] uppercase leading-none">Academy Instructor</p>
                                          <p className="text-[11px] text-slate-500 font-bold mt-1 leading-normal">{q.answer}</p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))
                              ) : (
                                <div className="text-center py-8 text-slate-400 text-xs font-bold space-y-2">
                                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                                    <i className="far fa-comments text-lg"></i>
                                  </div>
                                  <p>No questions have been posted for this lesson yet. Be the first to ask!</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Tab 4: Downloads & Resources */}
                        {playerTab === 'resources' && (
                          <div className="space-y-4 animate-in fade-in duration-200">
                            <h4 className="font-black text-slate-950 text-base">Available Lesson Files:</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {(getLessonsList(selectedCourse.id, selectedCourse.title)[activeLessonIndex]?.materials || []).map((mat, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between hover:border-[#B932B8] transition-all group">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-[#B932B8]">
                                      <i className="fas fa-file-pdf text-lg"></i>
                                    </div>
                                    <div className="text-left">
                                      <p className="text-xs font-bold text-slate-900 max-w-[140px] truncate">{mat.name}</p>
                                      <p className="text-[10px] text-slate-400 font-semibold">{mat.size}</p>
                                    </div>
                                  </div>
                                  <button 
                                    onClick={() => window.alert(`The file ${mat.name} will be prepared for download shortly.`)}
                                    className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-[#B932B8] hover:text-white flex items-center justify-center text-slate-500 text-xs transition-all active:scale-90"
                                    title="Download file"
                                  >
                                    <i className="fas fa-download"></i>
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Complete Lesson Outlines */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
                      <div className="border-b border-slate-100 pb-3">
                        <h4 className="font-black text-slate-900 text-xs uppercase tracking-widest flex items-center justify-between">
                          <span>Lesson Syllabus</span>
                          <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-500 font-mono font-bold">
                            {getLessonsList(selectedCourse.id, selectedCourse.title).length} Lessons
                          </span>
                        </h4>
                      </div>

                      <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                        {getLessonsList(selectedCourse.id, selectedCourse.title).map((les, idx) => {
                          const isActive = idx === activeLessonIndex;
                          const isVisitedBefore = (completedLessons[selectedCourse.id] || []).includes(idx);
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                setActiveLessonIndex(idx);
                                setIsVideoPlaying(false);
                                setVideoProgress(0);
                                setShowModelAnswer(false);
                              }}
                              className={`w-full p-4 rounded-2xl text-left border flex items-center justify-between transition-all duration-200 group ${
                                isActive 
                                  ? 'bg-[#B932B8] text-white border-transparent shadow-lg shadow-[#B932B8]/15 hover:shadow-xl' 
                                  : 'bg-slate-50 hover:bg-slate-100 border-slate-150 text-slate-900'
                              }`}
                            >
                              <div className="flex items-start space-x-3 max-w-[85%]">
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                                  isActive 
                                    ? 'bg-white text-[#B932B8]' 
                                    : isVisitedBefore 
                                      ? 'bg-green-500 text-white' 
                                      : 'bg-slate-200 text-slate-500'
                                }`}>
                                  {isVisitedBefore ? <i className="fas fa-check"></i> : idx + 1}
                                </span>
                                <div>
                                  <p className={`text-[11px] font-black line-clamp-2 ${isActive ? 'text-white' : 'text-slate-800'}`}>
                                    {les.title}
                                  </p>
                                  <span className={`text-[9px] font-mono font-bold uppercase tracking-wider ${isActive ? 'text-purple-200' : 'text-slate-400'}`}>
                                    Duration: {les.duration}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="shrink-0">
                                <i className={`fas ${
                                  isActive 
                                    ? 'fa-play-circle text-lg text-white' 
                                    : 'fa-lock-open text-xs text-slate-300'
                                }`}></i>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Final Exam & Automatic Certificate Card */}
                    {(() => {
                      const allCerts = [...localCerts, ...certificates.filter(c => !localCerts.some(lc => lc.id === c.id))];
                      const earnedCert = allCerts.find(c => {
                        const sameCourse = c.courseId
                          ? c.courseId === selectedCourse.id
                          : c.courseTitle.toLowerCase() === selectedCourse.title.toLowerCase();
                        const sameStudent = c.studentId
                          ? c.studentId === student.id
                          : c.studentName.toLowerCase() === student.fullName.toLowerCase();
                        return sameCourse && sameStudent;
                      });
                      const progressPct = getCourseProgressPercent(selectedCourse.id, selectedCourse.title);
                      return (
                        <div className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
                          earnedCert
                            ? 'bg-emerald-50 border-emerald-200'
                            : 'bg-gradient-to-br from-[#10223d] via-[#172f54] to-[#10223d] text-white border-[#10223d]'
                        }`}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                                earnedCert ? 'bg-emerald-600 text-white' : 'bg-gradient-to-br from-[#B932B8] to-[#3084FB] text-white'
                              }`}>
                                <i className={`fas ${earnedCert ? 'fa-certificate' : 'fa-award'} text-lg`}></i>
                              </div>
                              <div>
                                <p className={`text-[10px] font-black uppercase tracking-widest ${earnedCert ? 'text-emerald-700' : 'text-purple-300'}`}>
                                  {earnedCert ? 'Certificate Earned' : 'Final Exam'}
                                </p>
                                <h4 className={`text-sm font-black leading-tight ${earnedCert ? 'text-emerald-950' : 'text-white'}`}>
                                  {earnedCert ? `Code #${earnedCert.code}` : 'Earn Your Certificate'}
                                </h4>
                              </div>
                            </div>
                            <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                              earnedCert ? 'bg-emerald-200 text-emerald-900' : 'bg-white/15 text-white'
                            }`}>
                              {earnedCert
                                ? `${earnedCert.scorePercent ?? 100}%`
                                : `${progressPct}%`}
                            </span>
                          </div>
                          <p className={`text-[11px] font-medium leading-relaxed ${earnedCert ? 'text-emerald-800' : 'text-slate-300'}`}>
                            {earnedCert
                              ? 'Congratulations! Your official certificate is ready to view, download as PNG/PDF, or verify anytime.'
                              : 'Pass the course final exam (70%+) to automatically receive your official HOGAAN certificate with a unique 6-digit code.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowFinalExam(true)}
                            className={`w-full py-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all active:scale-[0.98] cursor-pointer ${
                              earnedCert
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                                : 'bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white shadow-lg'
                            }`}
                          >
                            <i className={`fas ${earnedCert ? 'fa-eye' : 'fa-pen-nib'} mr-2`}></i>
                            {earnedCert ? 'View & Download Certificate' : 'Take Final Exam'}
                          </button>
                        </div>
                      );
                    })()}

                    {/* Fast Academic Support Banner */}
                    <div className="bg-gradient-to-r from-slate-900 to-slate-950 p-6 rounded-3xl text-white border border-white/5 relative overflow-hidden text-center space-y-4">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-[#B932B8]/30 blur-2xl rounded-full pointer-events-none"></div>
                      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-[#B932B8] mx-auto text-xl">
                        <i className="fas fa-headset animate-bounce"></i>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-xs uppercase tracking-widest text-[#B932B8]">Need Extra Help?</h4>
                        <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                          Connect directly with instructors and fellow students anytime in the Community Chat tab.
                        </p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('chat')}
                        className="w-full py-3 bg-[#B932B8] hover:bg-[#a120a0] rounded-xl text-white font-black text-[10px] uppercase tracking-wider transition-all"
                      >
                        Go to Chat Group
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* REGULAR COURSES LIST */
              <div>
                <div className="mb-8 flex flex-col gap-4 bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center space-x-3 mb-1 md:mb-0">
                      <div className="w-10 h-10 rounded-xl bg-[#B932B8]/10 text-[#B932B8] flex items-center justify-center">
                        <i className="fas fa-layer-group"></i>
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">English Language Courses (A1–C2)</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mt-0.5">ALL ENGLISH LEARNING CATEGORIES & LEVELS</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-slate-900 text-white font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider">
                      {courses.filter(c => levelFilter === 'ALL' || c.level === levelFilter).length} Courses Available
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                    {['ALL', ...ENGLISH_LEVELS].map(lvl => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevelFilter(lvl)}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                          levelFilter === lvl
                            ? 'bg-[#B932B8] text-white border-[#B932B8]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#B932B8] hover:text-[#B932B8]'
                        }`}
                      >
                        {lvl === 'ALL' ? 'All Levels (A1–C2)' : lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 print:hidden">
                  {courses.filter(c => levelFilter === 'ALL' || c.level === levelFilter).length > 0 ? courses.filter(c => levelFilter === 'ALL' || c.level === levelFilter).map((course) => (
                    <div 
                      key={course.id} 
                      id={`course-card-${course.id}`} 
                      className="group bg-white rounded-[32px] shadow-sm hover:shadow-xl border border-slate-200/60 overflow-hidden transition-all duration-300 flex flex-col relative"
                    >
                      <div className="absolute top-4 left-4 z-10">
                        <span className="bg-black/40 backdrop-blur-md text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest font-mono">
                          {course.level}
                        </span>
                      </div>

                      <div className="h-48 relative overflow-hidden bg-slate-155">
                        {course.thumbnail ? (
                          <img 
                            src={course.thumbnail} 
                            alt={course.title} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className={`${course.color || 'bg-[#B932B8]'} w-full h-full flex items-center justify-center relative`}>
                            <i className={`fas ${course.icon || 'fa-graduation-cap'} text-6xl text-white/20`}></i>
                          </div>
                        )}
                        {!course.thumbnail && (
                          <div className="absolute bottom-4 left-4 bg-white p-3.5 rounded-2xl shadow-lg border border-slate-100">
                            <i className={`fas ${course.icon || 'fa-book-open'} text-lg text-slate-950`}></i>
                          </div>
                        )}
                      </div>
                      
                      <div className="p-6 md:p-8 flex-grow flex flex-col justify-between space-y-5">
                        <div className="space-y-3 text-left">
                          <div>
                            <h3 className="text-lg md:text-xl font-black text-slate-950 group-hover:text-[#B932B8] transition-colors line-clamp-1 leading-tight">{course.title}</h3>
                            <div className="flex items-center space-x-2 mt-1.5">
                              <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center">
                                <i className="fas fa-user-tie text-[10px] text-slate-500"></i>
                              </div>
                              <p className="text-[11px] text-slate-500 font-bold">{course.teacher}</p>
                            </div>
                          </div>

                          {course.description && (
                            <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 font-semibold">
                              {course.description}
                            </p>
                          )}
                        </div>

                        {(() => {
                          const progressPct = getCourseProgressPercent(course.id, course.title);
                          return (
                            <div className="space-y-2 text-left pt-2 border-t border-slate-100">
                              <div className="flex items-center justify-between text-[10px] font-black uppercase">
                                <span className="text-slate-400 tracking-wider">Your Progress</span>
                                <span className="text-[#B932B8]">{progressPct}% Complete</span>
                              </div>
                              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-[#B932B8] to-pink-500 rounded-full transition-all duration-1000" 
                                  style={{ width: `${progressPct}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })()}

                        <button 
                          onClick={() => {
                            setSelectedCourse(course);
                            setActiveLessonIndex(0);
                            setIsVideoPlaying(false);
                            setVideoProgress(0);
                            setPlayerTab('summary');
                            setShowModelAnswer(false);
                          }}
                          className="w-full py-4 rounded-xl bg-slate-900 border border-transparent hover:bg-[#B932B8] text-white font-black text-xs tracking-widest uppercase hover:shadow-[#B932B8]/20 hover:shadow-lg transition-all active:scale-95 duration-100 flex items-center justify-center space-x-2 cursor-pointer"
                        >
                          <span>Start Learning</span>
                          <i className="fas fa-play text-[9px] ml-1"></i>
                        </button>
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-full py-24 text-center bg-white rounded-3xl border border-slate-100">
                      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <i className="fas fa-book-open text-3xl"></i>
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">No courses available yet.</h3>
                      <p className="text-slate-500 mt-2">The administrator has not published courses for this level yet.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="print:hidden">
            <StudentChat
              activeUser={{ id: student.id, name: student.fullName, role: 'student' }}
              onRegisterRedirect={onRegisterRedirect}
              onLoginRedirect={onLoginRedirect}
            />
          </div>
        )}

        {activeTab === 'profile' && (
          <div id="student-profile-view" className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-6 duration-300">
            <div className={`col-span-full ${isVerified ? 'bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border-emerald-500/20 text-emerald-950' : 'bg-gradient-to-r from-amber-500/10 via-[#B932B8]/10 to-[#10223d]/5 border-amber-500/20 text-slate-900'} p-6 rounded-3xl border flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm relative overflow-hidden animate-in slide-in-from-top-4 print:hidden`}>
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isVerified ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                  <i className={`fas ${isVerified ? 'fa-shield-check text-xl' : 'fa-user-clock text-xl'} `}></i>
                </div>
                <div>
                  <h4 className="font-black text-sm md:text-base tracking-tight uppercase flex items-center gap-1.5">
                    {isVerified ? 'Congratulations! Your Account Is Verified' : 'VERIFY YOUR ACCOUNT'}
                    {isVerified && <span className="text-[10px] bg-emerald-500 text-white font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-widest">ACTIVE</span>}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed mt-0.5">
                    {isVerified 
                      ? 'You have successfully verified your official identification documents with HOGAAN Academy. Thank you!'
                      : 'Please upload your identification document (National ID, Passport, or Government ID) to enhance your account security.'}
                  </p>
                </div>
              </div>
              {!isVerified && (
                <button 
                  onClick={() => setActiveTab('verify')}
                  className="px-6 py-3 bg-[#B932B8] hover:bg-[#a120a0] text-white text-xs font-black uppercase tracking-widest rounded-2xl transition-all shadow-md active:scale-95 shrink-0"
                >
                  Verify Now
                </button>
              )}
            </div>

            <div className="lg:col-span-7 space-y-8 print:hidden">
              <div id="personal-info-card" className="bg-white rounded-[32px] border border-slate-200/80 p-8 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-2xl bg-[#B932B8]/10 flex items-center justify-center text-[#B932B8]">
                    <i className="fas fa-user text-sm"></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">{p.personal_info}</h3>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">General Student Records</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.full_name}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-id-card text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800 truncate">{student.fullName}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.email}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-envelope text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800 truncate">{student.email}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.phone}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-phone text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800 font-mono">{student.phone}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.gender}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-venus-mars text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800">
                        {formatGender(student.gender)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.birth_date}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-calendar-alt text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800 font-mono">{student.birthDate || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.address} / {p.country}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-map-marker-alt text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800 truncate">
                        {student.address ? `${student.address}, ${student.country || ''}` : student.country || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div id="enrollment-info-card" className="bg-white rounded-[32px] border border-slate-200/80 p-8 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-2xl bg-[#10223d]/10 flex items-center justify-center text-[#10223d]">
                    <i className="fas fa-money-check-alt text-sm"></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">{p.reg_details}</h3>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Status confirmation and history</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.reg_date}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-calendar-check text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800 font-mono">
                        {student.registrationDate ? new Date(student.registrationDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.status}</span>
                    <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-100 px-4 py-3.5 rounded-2xl text-emerald-800">
                      <i className="fas fa-check-circle text-emerald-500 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-black uppercase tracking-wider">{student.status}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.reg_type}</span>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-150 px-4 py-3.5 rounded-2xl">
                      <i className="fas fa-tags text-slate-400 text-xs shrink-0"></i>
                      <p className="text-xs md:text-sm font-bold text-slate-800 uppercase">
                        {isPaidStudent(student.registrationType) ? p.paid : p.free}
                      </p>
                    </div>
                  </div>

                  {isPaidStudent(student.registrationType) && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{p.amount}</span>
                      <div className="flex items-center space-x-2 bg-amber-50/50 border border-amber-100 px-4 py-3.5 rounded-2xl text-amber-900">
                        <i className="fas fa-hand-holding-usd text-amber-500 text-xs shrink-0"></i>
                        <p className="text-xs md:text-sm font-black font-mono">
                          {student.amount || '0'} {student.currency || 'USD'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center justify-start space-y-6">
              <div 
                id="digital-id-card-element" 
                className="w-full max-w-[380px] h-[520px] rounded-[32px] bg-gradient-to-br from-[#10223d] via-[#1b3a66] to-[#B932B8] text-white p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between border-2 border-white/20 select-none transform hover:scale-[1.02] transition-all duration-300 print:shadow-none print:border-black print:text-black print:bg-none print:max-w-[420px]"
              >
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-black/20 pointer-events-none"></div>
                
                <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-[#B932B8] flex items-center justify-center text-white text-xs font-black shadow-inner">
                      H
                    </div>
                    <div>
                      <h4 className="text-sm font-black tracking-widest text-white">HOGAAN</h4>
                      <p className="text-[8px] text-purple-200/80 font-bold uppercase tracking-widest">Digital Academy</p>
                    </div>
                  </div>
                  <span className={`${isVerified ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 text-slate-950 font-black border border-yellow-200 shadow-lg shadow-amber-500/20' : 'bg-emerald-500 text-white'} text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest flex items-center shrink-0`}>
                    <span className={`w-1.5 h-1.5 rounded-full mr-1 ${isVerified ? 'bg-slate-950' : 'bg-white'} animate-pulse`}></span>
                    {isVerified ? 'GOLD VERIFIED' : 'VERIFIED'}
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center my-6 relative z-10 space-y-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-white/10 backdrop-blur-md border-[3px] border-white/25 flex items-center justify-center text-3xl font-black text-white shadow-xl relative overflow-hidden">
                      {getInitials(student.fullName)}
                    </div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 rounded-md bg-gradient-to-tr from-amber-400 to-yellow-300 border border-amber-600 flex items-center justify-center shadow-md">
                      <i className="fas fa-microchip text-[10px] text-amber-900 animate-pulse"></i>
                    </div>
                  </div>

                  <div className="text-center">
                    <h2 className="text-lg font-black tracking-tight drop-shadow">{student.fullName}</h2>
                    <p className="text-[10px] text-purple-200/80 font-bold uppercase tracking-wider">{p.active_admitted}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-b border-white/10 py-4 relative z-10 text-xs">
                  <div>
                    <span className="text-[8px] text-purple-200/60 font-black uppercase tracking-widest block mb-0.5">{p.student_id}</span>
                    <button 
                      onClick={() => copyToClipboard(student.id)}
                      className="font-mono font-bold hover:text-purple-200 flex items-center space-x-1 outline-none relative hover:underline cursor-pointer"
                      title="Click to copy Student ID"
                    >
                      <span>{student.id.toUpperCase()}</span>
                      <i className="far fa-copy text-[10px] opacity-70"></i>
                      {copied && (
                        <span className="absolute -top-6 left-0 bg-black text-white px-2 py-0.5 rounded-lg text-[9px] font-black tracking-wider shadow">
                          {p.copied}
                        </span>
                      )}
                    </button>
                  </div>
                  <div>
                    <span className="text-[8px] text-purple-200/60 font-black uppercase tracking-widest block mb-0.5">{p.academic_status}</span>
                    <span className="font-bold text-[#32ffa5] uppercase tracking-wider">ACTIVE</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-purple-200/60 font-black uppercase tracking-widest block mb-0.5">{p.reg_type}</span>
                    <span className="font-bold uppercase">{isPaidStudent(student.registrationType) ? p.paid : p.free}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-purple-200/60 font-black uppercase tracking-widest block mb-0.5">DATE RANGE</span>
                    <span className="font-bold uppercase tracking-wide">2026 / 2027</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 relative z-10">
                  <div className="text-left">
                    <p className="text-[7px] text-purple-100/70 leading-normal max-w-[180px]">
                      {p.download_desc}
                    </p>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <div className="flex space-x-[2px] h-7 bg-white p-1 rounded-sm overflow-hidden" title="BARCODE">
                      <div className="w-[1px] bg-slate-900 h-full"></div>
                      <div className="w-[2px] bg-slate-900 h-full"></div>
                      <div className="w-[1px] bg-slate-900 h-full"></div>
                      <div className="w-[3px] bg-slate-900 h-full"></div>
                      <div className="w-[1px] bg-slate-900 h-full"></div>
                      <div className="w-[2px] bg-slate-900 h-full"></div>
                      <div className="w-[1px] bg-slate-900 h-full"></div>
                      <div className="w-[3px] bg-slate-900 h-full"></div>
                      <div className="w-[1px] bg-slate-900 h-full"></div>
                      <div className="w-[4px] bg-slate-900 h-full"></div>
                      <div className="w-[1px] bg-slate-900 h-full"></div>
                      <div className="w-[2px] bg-slate-900 h-full"></div>
                      <div className="w-[1px] bg-slate-900 h-full"></div>
                    </div>
                    <span className="text-[7px] font-mono tracking-wider text-purple-100/60">HGN-{student.id.substr(0, 5).toUpperCase()}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={handlePrint}
                className="print:hidden w-full max-w-[380px] py-4 rounded-2xl bg-[#10223d] hover:bg-[#1b3a66] text-white text-xs font-black uppercase tracking-widest flex items-center justify-center space-x-2 transition-all shadow-md active:scale-[0.98]"
              >
                <i className="fas fa-print"></i>
                <span>{p.print_card}</span>
              </button>
            </div>

            {/* Earned Certificates Section */}
            {(() => {
              const allCerts = [...localCerts, ...certificates.filter(c => !localCerts.some(lc => lc.id === c.id))];
              const myCerts = allCerts.filter(c =>
                c.studentId
                  ? c.studentId === student.id
                  : c.studentName.toLowerCase() === student.fullName.toLowerCase()
              );
              return (
                <div className="col-span-full bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5 print:hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#B932B8] to-[#3084FB] text-white flex items-center justify-center">
                        <i className="fas fa-certificate"></i>
                      </div>
                      <div>
                        <h3 className="text-base font-black text-[#10223d]">My Earned Certificates</h3>
                        <p className="text-xs text-slate-500 font-medium">Automatically issued when you pass a course final exam (70%+).</p>
                      </div>
                    </div>
                    <span className="text-xs font-black px-3 py-1 rounded-full bg-slate-100 text-[#10223d]">
                      {myCerts.length} {myCerts.length === 1 ? 'Certificate' : 'Certificates'}
                    </span>
                  </div>

                  {myCerts.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <i className="fas fa-award text-3xl text-slate-300 mb-2"></i>
                      <p className="text-sm font-bold text-slate-600">No certificates earned yet</p>
                      <p className="text-xs text-slate-400 mt-1">Open any course and pass the Final Exam to receive your verified 6-digit certificate automatically.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {myCerts.map(cert => (
                        <div key={cert.id} className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 flex flex-col justify-between gap-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
                                Verified • {cert.issueDate}
                              </p>
                              <h4 className="text-sm font-black text-[#10223d] mt-1">{cert.courseTitle}</h4>
                              <p className="text-xs text-slate-500 font-medium mt-0.5">
                                {cert.level || 'English Course'}
                                {typeof cert.scorePercent === 'number' && ` • Score: ${cert.scorePercent}%`}
                              </p>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-[#10223d] text-white font-mono text-xs font-black tracking-wider shrink-0">
                              #{cert.code}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={downloadingCertId === `${cert.id}-png`}
                              onClick={async () => {
                                setDownloadingCertId(`${cert.id}-png`);
                                try {
                                  await downloadCertificatePng(cert);
                                } finally {
                                  setDownloadingCertId(null);
                                }
                              }}
                              className="flex-1 py-2.5 px-3 rounded-xl bg-[#10223d] hover:bg-[#3084FB] text-white text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              <i className="fas fa-file-image mr-1.5"></i>PNG
                            </button>
                            <button
                              type="button"
                              disabled={downloadingCertId === `${cert.id}-pdf`}
                              onClick={async () => {
                                setDownloadingCertId(`${cert.id}-pdf`);
                                try {
                                  await downloadCertificatePdf(cert);
                                } finally {
                                  setDownloadingCertId(null);
                                }
                              }}
                              className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              <i className="fas fa-file-pdf mr-1.5"></i>PDF
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {activeTab === 'verify' && (
          <div className="max-w-3xl mx-auto bg-white rounded-[32px] border border-slate-250 shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            {isVerified ? (
              <div className="p-8 md:p-12 text-center space-y-8 relative overflow-hidden bg-gradient-to-b from-[#10223d] to-slate-950 text-white min-h-[500px] flex flex-col justify-center items-center">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#B932B8]/25 blur-[120px] rounded-full pointer-events-none"></div>
                <div className="absolute bottom-0 right-10 w-64 h-64 bg-amber-500/15 blur-[100px] rounded-full pointer-events-none"></div>

                <div className="relative flex justify-center py-2 animate-bounce">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-500 flex items-center justify-center text-slate-950 text-4xl shadow-2xl relative border-4 border-yellow-250">
                    <i className="fas fa-award"></i>
                    <span className="absolute -inset-2 rounded-full border border-amber-400/50 animate-ping"></span>
                  </div>
                </div>

                <div className="space-y-4 max-w-xl mx-auto">
                  <span className="text-amber-400 text-xs font-black uppercase tracking-widest bg-amber-400/10 px-4 py-1.5 rounded-full border border-amber-400/20">
                    FULLY VERIFIED MEMBERSHIP
                  </span>
                  
                  <div className="bg-white/5 border border-white/10 rounded-[24px] p-6 space-y-4 hover:border-amber-400/20 transition-all duration-300">
                    <h2 className="text-base md:text-lg font-black tracking-tight text-white leading-relaxed">
                      CONGRATULATIONS! YOU ARE NOW A VERIFIED ACTIVE MEMBER OF HOGAAN ACADEMY
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                      Your account status has been officially promoted to full verified membership. You now have permanent active access to all study resources.
                    </p>
                  </div>
                </div>

                <div className="w-full max-w-md bg-white/5 border border-white/5 rounded-2xl p-4 text-left grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">Name</span>
                    <span className="font-bold text-slate-200">{verifyName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">Country</span>
                    <span className="font-bold text-slate-200">{verifyCountry}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">Phone</span>
                    <span className="font-bold text-slate-200 font-mono">{verifyPhone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">ID Document</span>
                    <span className="font-bold text-amber-400 uppercase">{verifyIdType || 'National ID'} ({verifyIdNumber})</span>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-4 w-full max-w-md">
                  <button
                    onClick={() => setActiveTab('courses')}
                    className="w-full bg-[#B932B8] hover:bg-[#a120a0] py-4 rounded-xl text-white font-black text-xs uppercase tracking-widest transition-all hover:shadow-[#B932B8]/20 shadow-xl active:scale-95 flex items-center justify-center space-x-2"
                  >
                    <i className="fas fa-graduation-cap"></i>
                    <span>Back to Courses</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="w-full bg-slate-900 border border-white/15 hover:bg-slate-800 text-slate-300 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center space-x-2"
                  >
                    <i className="fas fa-id-card"></i>
                    <span>View ID Card</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 md:p-10 space-y-8">
                <div className="flex items-start space-x-4 border-b border-slate-100 pb-6">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-2xl text-[#B932B8] flex items-center justify-center text-xl shrink-0">
                    <i className="fas fa-user-shield"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-950 tracking-tight">Identity Verification Request</h3>
                    <p className="text-xs text-slate-550 leading-relaxed mt-1">
                      Please enter your accurate details below and attach images of your identification document (National ID, Passport, or Government ID) to unlock your official verified student card.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!verifyIdType) {
                      window.alert('Please select your identity card type first!');
                      return;
                    }
                    setIsVerifyingLoading(true);

                    setTimeout(() => {
                      setIsVerifyingLoading(false);
                      setIsVerified(true);
                    }, 1200);
                  }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Full Name
                      </label>
                      <input
                        required
                        type="text"
                        value={verifyName}
                        onChange={(e) => setVerifyName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs md:text-sm font-semibold border border-slate-200 focus:ring-2 focus:ring-[#B932B8] focus:border-transparent outline-none transition-all rounded-xl text-slate-900"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Phone Number
                      </label>
                      <input
                        required
                        type="text"
                        value={verifyPhone}
                        onChange={(e) => setVerifyPhone(e.target.value)}
                        placeholder="Ex: +251 90xxxxxxx"
                        className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs md:text-sm font-mono border border-slate-200 focus:ring-2 focus:ring-[#B932B8] focus:border-transparent outline-none transition-all rounded-xl text-slate-900"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                        City / Location
                      </label>
                      <input
                        required
                        type="text"
                        value={verifyCity}
                        onChange={(e) => setVerifyCity(e.target.value)}
                        placeholder="Ex: Jigjiga, Ethiopia"
                        className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs md:text-sm font-semibold border border-slate-200 focus:ring-2 focus:ring-[#B932B8] focus:border-transparent outline-none transition-all rounded-xl text-slate-900"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Select Country
                      </label>
                      <select
                        required
                        value={verifyCountry}
                        onChange={(e) => setVerifyCountry(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs md:text-sm font-bold border border-slate-200 focus:ring-2 focus:ring-[#B932B8] focus:border-transparent outline-none transition-all rounded-xl text-slate-900"
                      >
                        {[
                          "Somalia",
                          "Ethiopia",
                          "Kenya",
                          "Djibouti",
                          "Yemen",
                          "Saudi Arabia",
                          "Qatar",
                          "United Arab Emirates",
                          "Turkey",
                          "Oman",
                          "Kuwait",
                          "United States",
                          "United Kingdom",
                          "Canada",
                          "Sweden",
                          "Norway",
                          "Germany",
                          "Malaysia",
                          "Egypt",
                          "Sudan",
                          "South Sudan",
                          "Uganda",
                          "Tanzania",
                          "Eritrea",
                          "Somaliland",
                          "Puntland"
                        ].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3 bg-slate-50/50 p-6 rounded-2xl border border-dashed border-slate-200 transition-all duration-300">
                    <label className="text-xs font-black text-[#10223d] uppercase tracking-widest block">
                      Select Government Document ID
                    </label>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Choose one of the document types below to complete your verification.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      {[
                        { type: 'National ID', label: 'National ID', icon: 'fa-id-card' },
                        { type: 'Passport', label: 'Passport', icon: 'fa-passport' },
                        { type: 'Government ID', label: 'Other ID', icon: 'fa-file-invoice' }
                      ].map((item) => (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => setVerifyIdType(item.type as any)}
                          className={`p-4 border-2 rounded-xl text-center flex flex-col items-center justify-center space-y-2 transition-all duration-200 ${
                            verifyIdType === item.type
                              ? 'border-[#B932B8] bg-[#B932B8]/5 text-[#B932B8]'
                              : 'border-slate-200 hover:border-slate-300 text-slate-500 bg-white'
                          }`}
                        >
                          <i className={`fas ${item.icon} text-lg`}></i>
                          <span className="text-xs font-black uppercase tracking-wider">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {verifyIdType && (
                    <div className="space-y-6 bg-[#B932B8]/5 border border-[#B932B8]/10 p-6 rounded-3xl animate-in slide-in-from-top-4 duration-300">
                      <div className="flex items-center space-x-2 text-[#B932B8] font-bold border-b border-[#B932B8]/10 pb-3">
                        <i className="fas fa-camera"></i>
                        <h4 className="text-xs uppercase font-extrabold tracking-widest">
                          Complete Attachments: {verifyIdType}
                        </h4>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-extrabold text-[#B932B8] uppercase tracking-widest block">
                            ID or Document Number
                          </label>
                          <input
                            required
                            type="text"
                            value={verifyIdNumber}
                            onChange={(e) => setVerifyIdNumber(e.target.value)}
                            placeholder="Ex: ETH-892302-N3"
                            className="w-full px-4 py-3 bg-white text-xs md:text-sm font-mono font-bold border border-purple-200 focus:ring-2 focus:ring-[#B932B8] focus:border-transparent outline-none transition-all rounded-xl text-slate-900"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <span className="text-[10px] font-extrabold text-[#B932B8] uppercase tracking-widest">Front Cover Image</span>
                            <div 
                              onClick={() => document.getElementById('front-file-elem')?.click()}
                              className="border-2 border-dashed border-purple-200 hover:border-[#B932B8] bg-white h-40 rounded-2xl flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all relative overflow-hidden group"
                            >
                              {frontImage ? (
                                <>
                                  <img src={frontImage} alt="Front ID Preview" className="w-full h-full object-cover rounded-xl" />
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1">
                                    <i className="fas fa-edit"></i> Change Image
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="w-10 h-10 bg-purple-500/10 rounded-full flex items-center justify-center text-[#B932B8] mb-2">
                                    <i className="fas fa-id-card-alt text-base"></i>
                                  </div>
                                  <p className="text-[11px] text-[#B932B8] font-black uppercase">FRONT SIDE</p>
                                  <p className="text-[10px] text-slate-400 mt-1">Click to upload</p>
                                </>
                              )}
                              <input
                                required={!frontImage}
                                id="front-file-elem"
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => setFrontImage(reader.result as string);
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="hidden"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <span className="text-[10px] font-extrabold text-[#B932B8] uppercase tracking-widest">Back Cover Image</span>
                            <div 
                              onClick={() => document.getElementById('back-file-elem')?.click()}
                              className="border-2 border-dashed border-purple-200 hover:border-[#B932B8] bg-white h-40 rounded-2xl flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all relative overflow-hidden group"
                            >
                              {backImage ? (
                                <>
                                  <img src={backImage} alt="Back ID Preview" className="w-full h-full object-cover rounded-xl" />
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1">
                                    <i className="fas fa-edit"></i> Change Image
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="w-10 h-10 bg-purple-500/10 rounded-full flex items-center justify-center text-[#B932B8] mb-2">
                                    <i className="fas fa-id-card-alt text-base transform rotate-180"></i>
                                  </div>
                                  <p className="text-[11px] text-[#B932B8] font-black uppercase">BACK SIDE</p>
                                  <p className="text-[10px] text-slate-400 mt-1">Click to upload</p>
                                </>
                              )}
                              <input
                                required={!backImage}
                                id="back-file-elem"
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => setBackImage(reader.result as string);
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="hidden"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="px-6 py-3 border border-slate-200 hover:bg-slate-50 text-slate-605 font-bold text-xs uppercase tracking-widest rounded-xl transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isVerifyingLoading}
                      className="px-8 py-4 bg-slate-900 hover:bg-[#B932B8] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:shadow-lg transition-all active:scale-95 duration-100 disabled:opacity-50 flex items-center space-x-2"
                    >
                      {isVerifyingLoading ? (
                        <>
                          <i className="fas fa-circle-notch animate-spin text-white"></i>
                          <span>VERIFYING...</span>
                        </>
                      ) : (
                        <>
                          <i className="fas fa-shield-alt text-xxs"></i>
                          <span>SUBMIT VERIFICATION</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </div>

      {showFinalExam && selectedCourse && (() => {
        const allCerts = [...localCerts, ...certificates.filter(c => !localCerts.some(lc => lc.id === c.id))];
        const existingCert = allCerts.find(c => {
          const sameCourse = c.courseId
            ? c.courseId === selectedCourse.id
            : c.courseTitle.toLowerCase() === selectedCourse.title.toLowerCase();
          const sameStudent = c.studentId
            ? c.studentId === student.id
            : c.studentName.toLowerCase() === student.fullName.toLowerCase();
          return sameCourse && sameStudent;
        }) || null;

        return (
          <CourseFinalExamModal
            course={selectedCourse}
            student={student}
            lessons={getLessonsList(selectedCourse.id, selectedCourse.title)}
            existingCertificate={existingCert}
            onCertificateIssued={(newCert) => {
              setLocalCerts(prev => {
                if (prev.some(c => c.id === newCert.id)) return prev;
                return [newCert, ...prev];
              });
              onCertificateIssued?.(newCert);
            }}
            onClose={() => setShowFinalExam(false)}
          />
        );
      })()}
    </div>
  );
};

export default Courses;
