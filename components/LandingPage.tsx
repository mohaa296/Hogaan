import React, { useState } from 'react';
import { useLanguage } from '../LanguageContext';
import { Course } from '../types';
import { motion } from 'motion/react';
import { ENGLISH_CATEGORIES, getEnglishCourseArticle } from '../data/englishCurriculum';
import contactWomanPhoneImg from '../src/assets/images/contact_woman_phone_1798287018579.jpg';

const HERO_SLIDES = [
  '/assets/hero/slide_1.jpg',
  '/assets/hero/slide_2.jpg',
  '/assets/hero/slide_3.jpg',
  '/assets/hero/slide_4.jpg',
  '/assets/hero/slide_5.jpg'
];

const slideUpVariant = {
  hidden: { opacity: 0, y: 35 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.6, ease: "easeOut" } 
  }
};

const zoomUpVariant = {
  hidden: { opacity: 0, scale: 0.9, y: 25 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0, 
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } 
  }
};

const getCourseArticleData = (courseId: string, courseTitle: string, desc: string) => {
  return getEnglishCourseArticle(courseId, courseTitle, desc, 'en');
};

interface LandingPageProps {
  onSelectView: (view: 'public-register' | 'dashboard' | 'student-login') => void;
  courses: Course[];
}

const LandingPage: React.FC<LandingPageProps> = ({ onSelectView, courses }) => {
  const { t } = useLanguage();
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  React.useEffect(() => {
    HERO_SLIDES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (courses.length > 0 && !selectedCourse) {
      setSelectedCourse(courses[0]);
    }
  }, [courses, selectedCourse]);

  const handleCourseClick = (course: Course) => {
    setSelectedCourse(course);
    setTimeout(() => {
      const el = document.getElementById('course-article-view');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setContactForm({ name: '', email: '', message: '' });
      setFormSubmitted(false);
    }, 4000);
  };

  // Stats matching the layout mockup
  const stats = {
    courses: 319,
    registrations: 265,
    graduates: 324
  };

  // 12 English Language Learning Categories
  const categories = ENGLISH_CATEGORIES.map(c => ({ ...c }));

  const testimonials = [
    {
      id: 1,
      name: "Leyla Abdullahi Gure",
      role: "English Conversation Student",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250&h=250",
      rating: 5,
      text: "HOGAAN completely transformed my English confidence! I mastered everyday conversation, pronunciation, and all 12 tenses here, and now I speak fluently at work."
    },
    {
      id: 2,
      name: "Abdirahman Jamal",
      role: "English Grammar Student",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=250&h=250",
      rating: 5,
      text: "The clear explanations of active and passive voice, reported speech, and modal verbs helped me progress rapidly to Advanced (C1)."
    },
    {
      id: 3,
      name: "Fariha Elias",
      role: "Reading & Writing Graduate",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250&h=250",
      rating: 5,
      text: "I am so happy I chose HOGAAN. I easily mastered writing formal emails, structured essays, and upper-intermediate reading comprehension with continuous support."
    },
    {
      id: 4,
      name: "Yared Solomon",
      role: "Vocabulary & Idioms Graduate",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250&h=250",
      rating: 5,
      text: "The phrasal verbs, idioms with real meanings, and interactive quizzes dramatically boosted my listening comprehension and natural English vocabulary."
    }
  ];

  return (
    <div className="space-y-24 pb-20 overflow-x-hidden bg-[#fafbfc]">
      
      {/* SECTION 1: HERO CONTAINER */}
      <section id="hero" className="relative min-h-[90vh] flex flex-col justify-center px-4 md:px-8 py-12 md:py-20 overflow-hidden bg-[#10223d] text-white">
        
        {/* Full-width and Full-height cross-fading background slideshow */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {HERO_SLIDES.map((slideUrl, idx) => (
            <div
              key={slideUrl}
              aria-hidden="true"
              className={`absolute inset-0 bg-cover bg-center lg:bg-[position:right_20%_center] bg-no-repeat transition-opacity duration-[1500ms] ease-in-out ${
                idx === activeSlide ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ backgroundImage: `url(${slideUrl})` }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-[#10223d] via-[#10223d]/90 via-[#10223d]/65 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#10223d]/80 via-transparent to-transparent"></div>
          
          <div className="absolute bottom-20 left-10 w-80 h-80 bg-[#B932B8]/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-10 right-10 w-60 h-60 bg-[#3084FB]/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          
          {/* Left Column */}
          <motion.div 
            className="lg:col-span-7 space-y-8 text-left"
            variants={slideUpVariant}
            initial="hidden"
            animate="visible"
          >
            <div className="inline-flex items-center space-x-2 bg-[#B932B8]/20 border border-[#B932B8]/30 rounded-full px-4 py-1.5 text-[#B932B8] font-bold text-xs animate-pulse">
              <i className="fas fa-graduation-cap"></i>
              <span>Start Your Future Right Here</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight">
                Master the <span className="text-[#B932B8]">English Language</span> from A1 to C2
              </h1>
              <p className="text-sm md:text-base text-slate-200 max-w-xl leading-relaxed">
                Build fluency across grammar, all 12 tenses, vocabulary, speaking, listening, reading, writing, pronunciation, phrasal verbs, idioms, and interactive quizzes.
              </p>
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              <button
                onClick={() => onSelectView('public-register')}
                className="bg-[#B932B8] hover:bg-[#a120a0] text-white px-8 py-4 rounded-md font-black text-xs uppercase tracking-widest transition-all shadow-lg hover:shadow-xl shrink-0 flex items-center space-x-3 active:scale-95 duration-150"
              >
                <span>Register Now</span>
                <i className="fas fa-arrow-right text-xs"></i>
              </button>
              <button
                onClick={() => onSelectView('student-login')}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-8 py-4 rounded-md font-bold text-xs uppercase tracking-widest transition-all shrink-0 flex items-center space-x-2 active:scale-95"
              >
                <i className="fas fa-user-lock text-xs"></i>
                <span>Student Portal</span>
              </button>
            </div>

            <div className="pt-8 border-t border-slate-750 space-y-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                AFFILIATED PARTNERS:
              </p>
              <div className="flex flex-wrap items-center gap-6 opacity-80 transition-all">
                <div className="flex items-center space-x-1.5 font-black text-slate-300 text-xs">
                  <i className="fas fa-school text-sm text-[#B932B8] mr-1.5"></i>
                  <span>JIGJIGA ACADEMY</span>
                </div>
                <div className="flex items-center space-x-1.5 font-black text-slate-300 text-xs">
                  <i className="fas fa-cloud text-sm text-sky-400 mr-1.5"></i>
                  <span>CLOUD LEARNING</span>
                </div>
                <div className="flex items-center space-x-1.5 font-black text-slate-400 text-xs">
                  <i className="fas fa-award text-sm text-[#B932B8] mr-1.5"></i>
                  <span>GLOBAL EDUCATION</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Translucent stats badges */}
          <motion.div 
            className="lg:col-span-5 relative w-full h-[540px] hidden lg:flex items-center justify-center"
            variants={zoomUpVariant}
            initial="hidden"
            animate="visible"
          >
            <div className="absolute inset-0 rounded-[40px] border border-white/5 bg-white/5 backdrop-blur-[2px] pointer-events-none p-8 flex items-center justify-center">
              <div className="w-full h-full border border-[#B932B8]/10 rounded-[30px] flex items-center justify-center">
                <i className="fas fa-expand text-white/5 text-9xl"></i>
              </div>
            </div>

            {/* BADGE 1: Active Courses */}
            <div className="absolute left-[5%] top-[15%] bg-[#10223d]/85 backdrop-blur-md px-6 py-5 rounded-2xl shadow-2xl border border-white/10 z-30 flex items-center space-x-4 animate-pulse duration-[3000ms]">
              <div className="w-12 h-12 bg-[#B932B8]/15 text-[#B932B8] rounded-xl flex items-center justify-center">
                <i className="fas fa-book-open text-lg"></i>
              </div>
              <div>
                <h5 className="text-2xl font-black text-white leading-none">{stats.courses}</h5>
                <p className="text-[9px] font-black text-[#B932B8] uppercase tracking-widest mt-1.5">
                  Active Courses
                </p>
              </div>
            </div>

            {/* BADGE 2: Registered Students */}
            <div className="absolute right-[5%] top-[45%] bg-[#10223d]/85 backdrop-blur-md px-6 py-5 rounded-2xl shadow-2xl border border-white/10 z-30 flex items-center space-x-4">
              <div className="w-12 h-12 bg-sky-500/15 text-sky-400 rounded-xl flex items-center justify-center">
                <i className="fas fa-users text-lg"></i>
              </div>
              <div>
                <h5 className="text-2xl font-black text-white leading-none">{stats.registrations}0</h5>
                <p className="text-[9px] font-black text-sky-400 uppercase tracking-widest mt-1.5">
                  Student Registrations
                </p>
              </div>
            </div>

            {/* BADGE 3: Certified Alumni */}
            <div className="absolute left-[15%] bottom-[15%] bg-[#10223d]/85 backdrop-blur-md px-6 py-5 rounded-2xl shadow-2xl border border-white/10 z-30 flex items-center space-x-4">
              <div className="w-12 h-12 bg-emerald-500/15 text-emerald-400 rounded-xl flex items-center justify-center">
                <i className="fas fa-graduation-cap text-lg"></i>
              </div>
              <div>
                <h5 className="text-2xl font-black text-white leading-none">{stats.graduates}</h5>
                <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mt-1.5">
                  Certified Alumni
                </p>
              </div>
            </div>

          </motion.div>
        </div>
      </section>

      {/* SECTION 2: BROWSE BY CATEGORY SECTION */}
      <section id="service" className="py-12 max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row justify-between items-baseline gap-4 mb-12">
          <div className="space-y-2 text-left">
            <span className="text-xs font-black text-[#B932B8] bg-purple-50 px-4 py-1.5 rounded-full uppercase tracking-widest inline-block">
              Search by Category
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Browse by Field of Study
            </h2>
          </div>
          <button 
            onClick={() => onSelectView('public-register')}
            className="text-xs font-black text-[#3084FB] hover:text-[#B932B8] tracking-widest uppercase transition-colors flex items-center"
          >
            <span>View All Categories</span>
            <i className="fas fa-chevron-right ml-2 text-[10px]"></i>
          </button>
        </div>

        <motion.div 
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.08
              }
            }
          }}
        >
          {categories.map((cat) => (
            <motion.button
              key={cat.id}
              onClick={() => {
                const matched = courses.find(c => c.id === cat.id || c.title.toLowerCase() === cat.title.toLowerCase());
                if (matched) {
                  handleCourseClick(matched);
                } else {
                  onSelectView('public-register');
                }
              }}
              variants={zoomUpVariant}
              className="group bg-white p-6 rounded-3xl border border-slate-200/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center justify-center"
            >
              <div className="w-16 h-16 bg-slate-50 text-slate-700 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-[#3084FB] group-hover:text-white transition-all duration-300 group-hover:scale-110">
                <i className={`fas ${cat.icon} text-lg`}></i>
              </div>
              <h3 className="font-extrabold text-slate-850 text-sm tracking-wide mb-1 transition-colors group-hover:text-[#B932B8]">{cat.title}</h3>
              <p className="text-[10px] font-bold text-slate-400 group-hover:text-slate-500 uppercase tracking-widest">
                {cat.count} Lessons
              </p>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* SECTION 3: FEATURED PROGRAMS SECTION */}
      <section className="py-12 max-w-7xl mx-auto px-4 md:px-8">
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-black text-[#3084FB] bg-blue-50 px-4 py-1.5 rounded-full uppercase tracking-widest inline-block">
            Academic Program Listings
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Featured Academic Offers
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto text-xs leading-relaxed">
            Select and apply directly for immediate class assignments, standard curriculums, and certifications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => {
            const hasThumbnail = !!course.thumbnail;
            const isSelected = selectedCourse?.id === course.id;
            return (
              <div 
                key={course.id}
                onClick={() => handleCourseClick(course)}
                className={`group bg-white rounded-3xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left relative overflow-hidden cursor-pointer ${
                  isSelected 
                    ? 'ring-4 ring-[#B932B8]/30 border-[#B932B8] scale-[1.01]' 
                    : 'border-slate-200/60'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-4 right-4 bg-[#B932B8] text-white text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest z-10 shadow-sm animate-pulse">
                    Viewing Article
                  </div>
                )}

                <div className={`absolute top-0 left-0 w-1.5 h-full ${course.color || 'bg-[#B932B8]'}`}></div>

                <div className="p-6 space-y-4">
                  {hasThumbnail ? (
                    <div className="w-full h-40 rounded-2xl overflow-hidden relative bg-slate-100">
                      <img 
                        src={course.thumbnail} 
                        alt={course.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-3 left-3 bg-black/40 backdrop-blur-md text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest">
                        {course.level}
                      </span>
                    </div>
                  ) : (
                    <div className={`w-full h-16 rounded-2xl ${course.color || 'bg-purple-500'} flex items-center justify-between px-4 text-white shadow-sm`}>
                      <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-2.5 py-1 rounded-md">
                        {course.level}
                      </span>
                      <i className={`fas ${course.icon || 'fa-book'} text-xl opacity-80`}></i>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900 text-lg hover:text-[#3084FB] transition-colors leading-snug line-clamp-1" title={course.title}>
                      {course.title}
                    </h3>
                    <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
                      <i className="fas fa-map-marker-alt text-slate-350 shrink-0"></i>
                      <span>Jigjiga Campus • Hybrid</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs font-semibold text-[#B932B8]">
                      <i className="fas fa-user-tie text-slate-350 shrink-0"></i>
                      <span>{course.teacher || 'TBD'}</span>
                    </div>
                    {course.description && (
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed pt-1">
                        {course.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mx-6 mb-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 flex items-center space-x-1.5 hover:text-[#B932B8] transition-colors">
                    <i className="fas fa-book-open text-[11px] text-[#B932B8]"></i>
                    <span className="underline decoration-[#B932B8]/40 decoration-2 underline-offset-4 font-black uppercase tracking-wider text-[9px]">
                      Read Article
                    </span>
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectView('public-register');
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-[#B932B8] to-[#a120a0] text-white rounded-xl text-xs font-black transition-all flex items-center space-x-1 hover:shadow-md hover:brightness-105 active:scale-95 duration-100"
                  >
                    <span>Register</span>
                    <i className="fas fa-arrow-right text-[9px] ml-1.5 animate-pulse"></i>
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3.5: DETAILED COURSE ARTICLE SECTION WITH ORDER NOW */}
      {selectedCourse && (() => {
        const article = getCourseArticleData(selectedCourse.id, selectedCourse.title, selectedCourse.description || '');
        return (
          <section id="course-article-view" className="py-16 max-w-7xl mx-auto px-4 md:px-8 mt-12 bg-white border border-slate-100/90 rounded-[40px] shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#B932B8]/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-[#3084FB]/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>

            <motion.div
              key={selectedCourse.id}
              initial="hidden"
              animate="visible"
              variants={zoomUpVariant}
              className="space-y-12 relative z-10"
            >
              <div className="border-b border-slate-100 pb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black text-[#B932B8] bg-purple-50 px-3 py-1 rounded-full uppercase tracking-widest">
                      {selectedCourse.level || 'Beginner'}
                    </span>
                    <span className="text-[10px] font-black text-[#3084FB] bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                      <i className="fas fa-clock"></i> {article.quickFacts.duration}
                    </span>
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black text-slate-950 tracking-tight leading-none">
                    {article.title}
                  </h2>
                  <p className="text-[#B932B8] text-xs font-bold leading-relaxed">
                    {article.subtitle}
                  </p>
                </div>

                <div className="shrink-0 w-32 h-32 md:w-44 md:h-28 rounded-3xl overflow-hidden shadow-md border border-slate-100 bg-slate-50 relative">
                  {selectedCourse.thumbnail ? (
                    <img 
                      src={selectedCourse.thumbnail} 
                      alt={selectedCourse.title} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className={`w-full h-full ${selectedCourse.color || 'bg-gradient-to-r from-purple-500 to-indigo-500'} flex items-center justify-center text-white`}>
                      <i className={`fas ${selectedCourse.icon || 'fa-graduation-cap'} text-3xl opacity-75`}></i>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-8 space-y-10">
                  <div className="space-y-4">
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                      <i className="fas fa-file-alt text-[#3084FB]"></i>
                      {article.aboutTitle}
                    </h3>
                    <p className="text-slate-600 text-[13px] leading-relaxed whitespace-pre-line bg-gradient-to-r from-slate-50/50 to-transparent p-5 rounded-2xl border-l-4 border-[#3084FB]">
                      {article.aboutBody}
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-1">
                      <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <i className="fas fa-list-ol text-[#B932B8]"></i>
                        {article.syllabusTitle}
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Detailed step-by-step milestones to acquire complete mastery:
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {article.modules.map((mod, idx) => (
                        <div 
                          key={idx}
                          className="flex items-start gap-4 p-4 rounded-2xl border border-slate-100/80 bg-slate-50/30 hover:bg-slate-50 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#B932B8] to-[#912090] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
                            0{idx + 1}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-slate-850 text-xs text-slate-900">
                              {mod.t}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                              {mod.d}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-slate-50/80 rounded-3xl p-6 border border-slate-100/90 space-y-6">
                    <h4 className="text-xs font-black text-slate-800 tracking-wider uppercase">
                      Course Overview Facts
                    </h4>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                          <i className="fas fa-calendar-day text-xs"></i>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Duration</p>
                          <p className="text-xs font-black text-slate-800">{article.quickFacts.duration}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#3084FB] flex items-center justify-center shrink-0">
                          <i className="fas fa-layer-group text-xs"></i>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Academic Level</p>
                          <p className="text-xs font-black text-slate-800">{article.quickFacts.level}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                          <i className="fas fa-hourglass-half text-xs"></i>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total Hours</p>
                          <p className="text-xs font-black text-slate-800">{article.quickFacts.hours}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-50 text-[#B932B8] flex items-center justify-center shrink-0">
                          <i className="fas fa-comments text-xs"></i>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Instruction</p>
                          <p className="text-xs font-black text-slate-800">{article.quickFacts.languageName}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#B932B8]/5 rounded-3xl p-6 border border-[#B932B8]/10 space-y-4">
                    <h4 className="text-xs font-black text-[#B932B8] tracking-wider uppercase">
                      {article.outcomesTitle}
                    </h4>
                    <ul className="space-y-3">
                      {article.outcomes.map((out, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-655">
                          <i className="fas fa-check-circle text-emerald-500 shrink-0 mt-0.5 text-[13px]"></i>
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* SECTION BOTTOM: ORDER NOW */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-950 text-white rounded-[32px] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden mt-6">
                <div className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none mix-blend-overlay"></div>
                <div className="absolute -top-10 -right-10 w-44 h-44 bg-[#B932B8]/20 rounded-full blur-2xl"></div>

                <div className="space-y-2 text-center md:text-left relative z-10 max-w-xl">
                  <h4 className="text-lg md:text-xl font-black text-white tracking-tight leading-snug">
                    Ready to build high-end mastery in this program?
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Enroll right now to lock in your curriculum resources, secure hybrid sessions, and study with dedicated field experts.
                  </p>
                </div>

                <div className="shrink-0 relative z-10">
                  <button
                    onClick={() => onSelectView('public-register')}
                    className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-[#B932B8] to-[#e83ce7] text-white hover:from-[#3084FB] hover:to-[#5ca0ff] rounded-2xl text-sm font-black uppercase tracking-wider transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg shadow-[#B932B8]/20 hover:shadow-[#3084FB]/20 flex items-center justify-center space-x-2"
                  >
                    <i className="fas fa-cart-arrow-down mr-1 animate-bounce"></i>
                    <span>REGISTER NOW (ORDER NOW)</span>
                  </button>
                </div>
              </div>

            </motion.div>
          </section>
        );
      })()}

      {/* SECTION 4: ABOUT ACADEMY PRESTIGE */}
      <section id="about" className="py-12 bg-white rounded-[40px] px-6 border border-slate-100 max-w-7xl mx-auto shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="relative p-2 flex justify-center items-center">
            <div className="relative w-full max-w-md h-80 bg-gradient-to-tr from-[#3084FB] to-[#B932B8] rounded-[32px] p-1.5 shadow-2xl overflow-hidden">
              <div className="w-full h-full rounded-[26px] bg-slate-900 z-10 relative overflow-hidden flex flex-col justify-end p-8 text-left">
                <blockquote className="space-y-4">
                  <p className="text-white font-medium text-sm leading-relaxed italic">
                    "Registering with HOGAAN gave me fast admission at the Jigjiga campus. I immediately accessed the official English courses and connected directly with my instructors."
                  </p>
                  <footer className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-xs font-black text-[#B932B8]">
                      A
                    </div>
                    <div>
                      <cite className="not-italic text-slate-200 font-bold text-xs block">Anas Mohamed</cite>
                      <cite className="not-italic text-slate-400 text-[10px] font-bold block uppercase tracking-wider">English Language Student (B2)</cite>
                    </div>
                  </footer>
                </blockquote>
              </div>
            </div>
            
            <div className="absolute right-0 bottom-[-10px] bg-white border border-slate-100 p-4 rounded-2xl shadow-2xl flex items-center space-x-3 max-w-[170px]">
              <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-[#3084FB]">
                <i className="fas fa-globe text-sm"></i>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-700 leading-none">100%</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Digital Flow</p>
              </div>
            </div>
          </div>

          <div className="space-y-6 text-left">
            <span className="text-xs font-black text-[#B932B8] bg-purple-50 px-4 py-1.5 rounded-full uppercase tracking-widest inline-block">
              {t('menu_about')}
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight">
              Academic Integrity & Systems
            </h2>
            <p className="text-slate-500 leading-relaxed text-xs md:text-sm">
              HOGAAN is an educational management portal designed to host seamless student entries, map comprehensive English course structures, and secure academic profiles across regions.
            </p>
            
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="border-l-4 border-[#B932B8] pl-4 space-y-1">
                <h4 className="text-2xl font-black text-slate-800">100%</h4>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                  Absolute Transparency
                </p>
              </div>
              <div className="border-l-4 border-[#3084FB] pl-4 space-y-1">
                <h4 className="text-2xl font-black text-slate-800">Gemini</h4>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                  AI Analytical Forecasts
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 4.5: STUDENT TESTIMONIALS & SUCCESS STORIES */}
      <section id="testimonials" className="py-16 bg-[#fafbfc] px-6 max-w-7xl mx-auto text-center space-y-12">
        <div className="space-y-4 max-w-2xl mx-auto">
          <span className="text-xs font-black text-[#B932B8] bg-purple-50 px-4 py-1.5 rounded-full uppercase tracking-widest inline-block">
            Student Testimonials
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
            What Our Outstanding Students Say
          </h2>
          <p className="text-slate-500 text-xs md:text-sm">
            Join hundreds of successful graduates who built their dreams with HOGAAN. Here are some of their true success stories.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {testimonials.map((testimonial) => (
            <div 
              key={testimonial.id}
              className="bg-white p-7 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between text-left relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/5 to-transparent rounded-bl-full group-hover:scale-110 transition-transform duration-300"></div>

              <div className="space-y-4 relative z-10">
                <div className="flex items-center space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <i key={i} className="fas fa-star text-xs text-amber-400"></i>
                  ))}
                </div>

                <p className="text-slate-600 text-xs leading-relaxed italic">
                  "{testimonial.text}"
                </p>
              </div>

              <div className="flex items-center space-x-4 pt-6 mt-6 border-t border-slate-50 relative z-10">
                <img 
                  src={testimonial.image} 
                  alt={testimonial.name} 
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-100 shadow-md group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="font-extrabold text-slate-950 text-sm leading-tight">
                    {testimonial.name}
                  </h4>
                  <span className="text-[10px] font-bold text-[#B932B8] uppercase tracking-wider block mt-0.5">
                    {testimonial.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: CONTACT HOGAAN OFFICE */}
      <section id="contact" className="py-12 bg-slate-900 text-white rounded-[40px] px-6 md:px-12 max-w-7xl mx-auto relative overflow-hidden">
        {/* Subtle woman-on-phone background matching the card's rounded shape */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-[position:70%_20%] bg-no-repeat opacity-25 pointer-events-none"
          style={{ backgroundImage: `url(${contactWomanPhoneImg})` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/75 to-slate-900/60 pointer-events-none"
        />
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#B932B8]/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#3084FB]/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          <div className="space-y-6 flex flex-col justify-center text-left">
            <span className="text-xs font-black text-[#3084FB] bg-[#3084FB]/15 px-4 py-1.5 rounded-full uppercase tracking-widest inline-block self-start">
              {t('menu_contact')}
            </span>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
              Contact HOGAAN Office
            </h2>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              Do you have questions regarding enrollment limits, specific custom curriculums, or regional registration? Get in touch with our staff.
            </p>

            <div className="space-y-4 pt-4 border-t border-slate-800">
              <div className="flex items-center space-x-3 text-xs">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-[#3084FB]">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <span>Ethiopia, Jigjiga</span>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-[#B932B8]">
                  <i className="fas fa-envelope"></i>
                </div>
                <span>maxmaadcabdi197@gmail.com</span>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-[#3084FB]">
                  <i className="fas fa-phone-alt"></i>
                </div>
                <span>+251906567134 / +251723723088</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-md p-8 rounded-3xl border border-slate-800 shadow-2xl">
            {formSubmitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 text-3xl">
                  <i className="fas fa-paper-plane animate-bounce"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold">{t('success_header')}</h3>
                  <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                    Your message was successfully received. Our support team will respond shortly.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 outline-none text-white focus:border-[#3084FB] transition-colors text-xs"
                    placeholder="Abdi Farah / Almaz Kebede"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    Your Email
                  </label>
                  <input
                    required
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 outline-none text-white focus:border-[#3084FB] transition-colors text-xs"
                    placeholder="student@example.com"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 outline-none text-white focus:border-[#3084FB] transition-colors text-xs resize-none"
                    placeholder="Write your message here..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#3084FB] hover:bg-[#1a6ee1] font-black text-white rounded-xl py-3.5 mt-2 transition-transform duration-100 active:scale-95 shadow-lg shadow-sky-950 flex items-center justify-center space-x-2"
                >
                  <i className="fas fa-paper-plane text-xs"></i>
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>

        </div>
      </section>

      <footer className="pt-8 text-center text-slate-450 text-xs">
        <p>© {new Date().getFullYear()} HOGAAN - {t('app_name')}. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
