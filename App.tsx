import React, { useState, useEffect } from 'react';
import { AppState, Student, StudentStatus, AppNotification, Course, CertificateRecord, ActivityEvent } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import PendingList from './components/PendingList';
import AIInsights from './components/AIInsights';
import LandingPage from './components/LandingPage';
import PublicSuccess from './components/PublicSuccess';
import Courses from './components/Courses';
import CourseManager from './components/CourseManager';
import StudentChat from './components/StudentChat';
import { useLanguage } from './LanguageContext';
import Navbar from './components/Navbar';
import StudentLogin from './components/StudentLogin';
import AdminLogin from './components/AdminLogin';
import ActivityMonitor from './components/ActivityMonitor';
import { EmailsLog } from './components/EmailsLog';
import GetCertificate from './components/GetCertificate';
import CertificateManager from './components/CertificateManager';
import RegistrationAnnouncementModal from './components/RegistrationAnnouncementModal';
import OfflineIndicator from './components/OfflineIndicator';

const App: React.FC = () => {
  const { t } = useLanguage();
  const [state, setState] = useState<AppState>({
    students: [],
    courses: [],
    notifications: [],
    certificates: [],
    view: 'landing'
  });

  const [toasts, setToasts] = useState<AppNotification[]>([]);
  const [showRegistrationNotice, setShowRegistrationNotice] = useState<boolean>(true);
  // Kept in React memory only (never stored in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string>('');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([]);

  const fetchAdminActivity = (token: string) => {
    if (!token) return;
    fetch('/api/admin/activity', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (Array.isArray(data)) setActivityEvents(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (adminToken) {
      fetchAdminActivity(adminToken);
    } else {
      setActivityEvents([]);
    }
  }, [adminToken]);

  const [activeStudent, setActiveStudent] = useState<Student | null>(() => {
    const saved = localStorage.getItem('hogaan_active_student');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [lastRegisteredStudent, setLastRegisteredStudent] = useState<Student | null>(null);

  useEffect(() => {
    if (activeStudent) {
      localStorage.setItem('hogaan_active_student', JSON.stringify(activeStudent));
    } else {
      localStorage.removeItem('hogaan_active_student');
    }
  }, [activeStudent]);

  useEffect(() => {
    const savedStudents = localStorage.getItem('hogaan_students');
    const savedNotifs = localStorage.getItem('hogaan_notifications');
    const savedCourses = localStorage.getItem('hogaan_courses');

    const initialStudents = savedStudents ? JSON.parse(savedStudents) : [];
    const initialNotifs = savedNotifs ? JSON.parse(savedNotifs) : [];
    const initialCourses = savedCourses ? JSON.parse(savedCourses) : [];

    setState(prev => ({
      ...prev,
      students: initialStudents,
      notifications: initialNotifs,
      courses: initialCourses
    }));

    fetch("/api/courses")
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data)) {
          setState(prev => ({ ...prev, courses: data }));
          localStorage.setItem('hogaan_courses', JSON.stringify(data));
        }
      })
      .catch(err => console.error("Error loading courses:", err));

    fetch("/api/students")
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data)) {
          setState(prev => ({ ...prev, students: data }));
          localStorage.setItem('hogaan_students', JSON.stringify(data));
        }
      })
      .catch(err => console.error("Error loading students:", err));

    fetch("/api/notifications")
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data)) {
          setState(prev => ({ ...prev, notifications: data }));
          localStorage.setItem('hogaan_notifications', JSON.stringify(data));
        }
      })
      .catch(err => console.error("Error loading notifications:", err));

    fetch("/api/certificates")
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data)) {
          setState(prev => ({ ...prev, certificates: data }));
          localStorage.setItem('hogaan_certificates', JSON.stringify(data));
        }
      })
      .catch(err => console.error("Error loading certificates:", err));
  }, []);

  // Real-time server updates subscriber (Server-Sent Events)
  useEffect(() => {
    const eventSource = new EventSource("/api/updates/stream");

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);

        if (payload.type === "course_added") {
          const newCourse: Course = payload.data;
          setState(prev => {
            if (prev.courses.some(c => c.id === newCourse.id)) return prev;
            return { ...prev, courses: [...prev.courses, newCourse] };
          });

          const newNotif: AppNotification = {
            id: Math.random().toString(36).substr(2, 9),
            studentId: "system",
            studentName: "SYSTEM",
            message: `NEW COURSE: "${newCourse.title}" has been added to the catalog!`,
            timestamp: new Date().toLocaleTimeString("en-US"),
            type: "info"
          };
          showToast(newNotif);
        }

        if (payload.type === "course_deleted") {
          const { id } = payload.data;
          setState(prev => ({
            ...prev,
            courses: prev.courses.filter(c => c.id !== id)
          }));
        }

        if (payload.type === "certificate_added") {
          const newCert: CertificateRecord = payload.data;
          setState(prev => {
            const existing = prev.certificates || [];
            if (existing.some(c => c.id === newCert.id)) return prev;
            const updated = [newCert, ...existing];
            localStorage.setItem('hogaan_certificates', JSON.stringify(updated));
            return { ...prev, certificates: updated };
          });
        }

        if (payload.type === "certificate_deleted") {
          const { id } = payload.data;
          setState(prev => {
            const updated = (prev.certificates || []).filter(c => c.id !== id);
            localStorage.setItem('hogaan_certificates', JSON.stringify(updated));
            return { ...prev, certificates: updated };
          });
        }

        if (payload.type === "student_registered") {
          const newStudent: Student = payload.data;
          setState(prev => {
            if (prev.students.some(s => s.id === newStudent.id)) return prev;
            return { ...prev, students: [...prev.students, newStudent] };
          });

          const newNotif: AppNotification = {
            id: Math.random().toString(36).substr(2, 9),
            studentId: newStudent.id,
            studentName: newStudent.fullName,
            message: `NEW STUDENT: ${newStudent.fullName} registered (${newStudent.email})!`,
            timestamp: new Date().toLocaleTimeString("en-US"),
            type: "info"
          };
          showToast(newNotif);
        }

        if (payload.type === "student_approved") {
          const { student, notification } = payload.data;
          setState(prev => {
            const updated = prev.students.map(s => s.id === student.id ? { ...s, status: student.status } : s);
            return {
              ...prev,
              students: updated,
              notifications: notification && !prev.notifications.some(n => n.id === notification.id)
                ? [notification, ...prev.notifications].slice(0, 20)
                : prev.notifications
            };
          });

          if (notification) {
            showToast(notification);
          }
        }

        if (payload.type === "student_rejected") {
          const { student, notification } = payload.data;
          setState(prev => {
            const updated = prev.students.map(s => s.id === student.id ? { ...s, status: student.status } : s);
            return {
              ...prev,
              students: updated,
              notifications: notification && !prev.notifications.some(n => n.id === notification.id)
                ? [notification, ...prev.notifications].slice(0, 20)
                : prev.notifications
            };
          });

          if (notification) {
            showToast(notification);
          }
        }

        if (payload.type === "student_blocked") {
          const { student, notification } = payload.data;
          setState(prev => ({
            ...prev,
            students: prev.students.map(s => s.id === student.id ? { ...s, ...student, status: StudentStatus.BLOCKED } : s)
          }));
          setActiveStudent(curr => {
            if (curr && curr.id === student.id) {
              localStorage.removeItem('hogaan_active_student');
              setState(prev => ({ ...prev, view: 'landing' }));
              return null;
            }
            return curr;
          });
          if (notification) showToast(notification);
        }

        if (payload.type === "student_deleted") {
          const { id } = payload.data;
          setState(prev => ({
            ...prev,
            students: prev.students.filter(s => s.id !== id)
          }));
          setActiveStudent(curr => {
            if (curr && curr.id === id) {
              localStorage.removeItem('hogaan_active_student');
              setState(prev => ({ ...prev, view: 'landing' }));
              return null;
            }
            return curr;
          });
        }

        if (payload.type === "student_activity") {
          const newEvent: ActivityEvent = payload.data;
          setActivityEvents(prev => {
            if (prev.some(e => e.id === newEvent.id)) return prev;
            return [newEvent, ...prev].slice(0, 300);
          });
        }
      } catch (err) {
        console.error("Error handling real-time push update:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn("SSE stream closed or retrying connection...", err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  useEffect(() => {
    if (state.students.length > 0) {
      localStorage.setItem('hogaan_students', JSON.stringify(state.students));
    }
    if (state.notifications.length > 0) {
      localStorage.setItem('hogaan_notifications', JSON.stringify(state.notifications));
    }
    if (state.courses.length > 0) {
      localStorage.setItem('hogaan_courses', JSON.stringify(state.courses));
    }
  }, [state.students, state.notifications, state.courses]);

  const addStudent = (newStudent: Student) => {
    const isPublicMode = state.view === 'public-register';
    const initialStatus = StudentStatus.PENDING;
    const studentWithStatus = { ...newStudent, status: initialStatus };

    fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(studentWithStatus)
    })
      .then(res => res.json())
      .then(realStudent => {
        if (isPublicMode) {
          setLastRegisteredStudent(realStudent);
          localStorage.setItem('hogaan_last_registered_email', realStudent.email);
          if (realStudent.phone) {
            localStorage.setItem('hogaan_last_registered_phone', realStudent.phone);
          }
        }
        setState(prev => ({
          ...prev,
          students: [...prev.students, realStudent],
          view: isPublicMode ? 'public-success' : 'pending-list'
        }));
      })
      .catch(err => {
        console.error("Error saving student to api:", err);
        if (isPublicMode) {
          setLastRegisteredStudent(studentWithStatus);
          localStorage.setItem('hogaan_last_registered_email', studentWithStatus.email);
          if (studentWithStatus.phone) {
            localStorage.setItem('hogaan_last_registered_phone', studentWithStatus.phone);
          }
        }
        setState(prev => ({
          ...prev,
          students: [...prev.students, studentWithStatus],
          view: isPublicMode ? 'public-success' : 'pending-list'
        }));
      });
  };

  const addCourse = (course: Course) => {
    fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course)
    })
      .then(res => res.json())
      .then(newC => {
        setState(prev => ({
          ...prev,
          courses: [...prev.courses, newC]
        }));
      })
      .catch(err => {
        console.error("Error adding course to server:", err);
        setState(prev => ({
          ...prev,
          courses: [...prev.courses, course]
        }));
      });
  };

  const deleteCourse = (id: string) => {
    if (window.confirm(t('confirm_delete_course'))) {
      fetch(`/api/courses/${id}`, { method: "DELETE" })
        .then(() => {
          setState(prev => ({
            ...prev,
            courses: prev.courses.filter(c => c.id !== id)
          }));
        })
        .catch(err => {
          console.error("Error deleting course from server:", err);
          setState(prev => ({
            ...prev,
            courses: prev.courses.filter(c => c.id !== id)
          }));
        });
    }
  };

  const showToast = (notif: AppNotification) => {
    setToasts(prev => [...prev, notif]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== notif.id));
    }, 5000);
  };

  const adminHeaders = () => ({
    'Content-Type': 'application/json',
    ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {})
  });

  const handleAdminLogout = () => {
    if (adminToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` }
      }).catch(() => {});
    }
    setAdminToken('');
    setAdminEmail('');
    setActivityEvents([]);
    setView('landing');
  };

  const approveStudent = (id: string) => {
    const student = state.students.find(s => s.id === id);
    if (!student || !adminToken) return;

    fetch(`/api/students/${id}/approve`, { method: "POST", headers: adminHeaders() })
      .then(res => res.json())
      .then(data => {
        if (data?.student) {
          setState(prev => ({
            ...prev,
            students: prev.students.map(s => s.id === id ? { ...s, ...data.student, status: StudentStatus.APPROVED } : s),
            notifications: data.notification && !prev.notifications.some(n => n.id === data.notification.id)
              ? [data.notification, ...prev.notifications].slice(0, 20)
              : prev.notifications
          }));
        }
      })
      .catch(err => {
        console.error("Error approving student on server:", err);
      });
  };

  const rejectStudent = (id: string) => {
    const student = state.students.find(s => s.id === id);
    if (!student || !adminToken) return;

    fetch(`/api/students/${id}/reject`, { method: "POST", headers: adminHeaders() })
      .then(res => res.json())
      .then(data => {
        if (data?.student) {
          setState(prev => ({
            ...prev,
            students: prev.students.map(s => s.id === id ? { ...s, ...data.student, status: StudentStatus.REJECTED } : s),
            notifications: data.notification && !prev.notifications.some(n => n.id === data.notification.id)
              ? [data.notification, ...prev.notifications].slice(0, 20)
              : prev.notifications
          }));
        }
      })
      .catch(err => {
        console.error("Error rejecting student:", err);
      });
  };

  const blockStudent = (id: string, reason: string) => {
    if (!adminToken) return;
    fetch(`/api/students/${id}/block`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({ reason })
    })
      .then(res => res.json())
      .then(data => {
        if (data?.student) {
          setState(prev => ({
            ...prev,
            students: prev.students.map(s => s.id === id ? { ...s, ...data.student, status: StudentStatus.BLOCKED } : s)
          }));
          if (data.notification) showToast(data.notification);
        }
      })
      .catch(err => console.error("Error blocking student:", err));
  };

  const unblockStudent = (id: string) => {
    if (!adminToken) return;
    fetch(`/api/students/${id}/unblock`, {
      method: "POST",
      headers: adminHeaders()
    })
      .then(res => res.json())
      .then(data => {
        if (data?.student) {
          setState(prev => ({
            ...prev,
            students: prev.students.map(s => s.id === id ? { ...s, ...data.student, status: StudentStatus.APPROVED } : s)
          }));
          if (data.notification) showToast(data.notification);
        }
      })
      .catch(err => console.error("Error unblocking student:", err));
  };

  const deleteStudent = (id: string) => {
    if (!adminToken) return;
    fetch(`/api/students/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data?.success) {
          setState(prev => ({
            ...prev,
            students: prev.students.filter(s => s.id !== id)
          }));
          showToast({
            id: Math.random().toString(36).substr(2, 9),
            studentId: id,
            studentName: 'Student',
            message: 'Student account permanently deleted.',
            timestamp: new Date().toLocaleTimeString('en-US'),
            type: 'error'
          });
        }
      })
      .catch(err => console.error("Error deleting student:", err));
  };

  const setView = (view: AppState['view']) => {
    setState(prev => ({ ...prev, view }));
  };

  const renderView = () => {
    switch (state.view) {
      case 'landing':
        return <LandingPage onSelectView={setView} courses={state.courses} />;
      case 'admin-login':
        return (
          <AdminLogin
            onSuccess={(token, email) => {
              setAdminToken(token);
              setAdminEmail(email);
              setState(prev => ({ ...prev, view: 'dashboard' }));
            }}
            onCancel={() => setView('landing')}
          />
        );
      case 'student-login':
        return (
          <StudentLogin
            students={state.students}
            onLoginSuccess={(student) => {
              setActiveStudent(student);
              setState(prev => ({ ...prev, view: 'courses' }));
            }}
            onAdminLoginSuccess={() => {
              setState(prev => ({ ...prev, view: adminToken ? 'dashboard' : 'admin-login' }));
            }}
            onCancel={() => setView('landing')}
          />
        );
      case 'courses':
        return activeStudent ? (
          <Courses
            student={activeStudent}
            courses={state.courses}
            certificates={state.certificates || []}
            onCertificateIssued={(newCert) => {
              setState(prev => {
                const existing = prev.certificates || [];
                if (existing.some(c => c.id === newCert.id)) return prev;
                const updated = [newCert, ...existing];
                localStorage.setItem('hogaan_certificates', JSON.stringify(updated));
                return { ...prev, certificates: updated };
              });
            }}
            onBack={() => setView('landing')}
            onRegisterRedirect={() => setView('public-register')}
            onLoginRedirect={() => setView('student-login')}
          />
        ) : <LandingPage onSelectView={setView} courses={state.courses} />;
      case 'public-register':
        return (
          <div className="min-h-screen bg-slate-50 pt-10 px-4">
            <div className="max-w-3xl mx-auto flex items-center justify-between mb-8">
              <button onClick={() => setView('landing')} className="text-slate-600 hover:text-[#B932B8] flex items-center space-x-2.5 font-bold transition-colors active:scale-95">
                <i className="fas fa-arrow-left text-sm"></i>
                <span>{t('go_back')}</span>
              </button>
              <h1 className="text-2xl font-black text-[#B932B8] tracking-wider">HOGAAN</h1>
            </div>
            <StudentForm onAdd={addStudent} isPublic />
          </div>
        );
      case 'public-success':
        return (
          <PublicSuccess
            student={lastRegisteredStudent}
            onBackHome={() => setView('landing')}
            onAutoLogin={(student) => {
              setActiveStudent(student);
              setState(prev => ({ ...prev, view: 'courses' }));
            }}
          />
        );
      case 'emails-log':
        return <EmailsLog onBack={() => setView('dashboard')} />;
      case 'dashboard':
        return <Dashboard students={state.students} notifications={state.notifications} />;
      case 'register':
        return <StudentForm onAdd={addStudent} />;
      case 'pending-list':
        return <PendingList students={state.students} onApprove={approveStudent} onReject={rejectStudent} />;
      case 'list':
        return (
          <StudentList
            students={state.students}
            onApprove={approveStudent}
            onBlock={blockStudent}
            onUnblock={unblockStudent}
            onDelete={deleteStudent}
          />
        );
      case 'activity-log':
        return (
          <ActivityMonitor
            events={activityEvents}
            onRefresh={() => fetchAdminActivity(adminToken)}
          />
        );
      case 'manage-courses':
        return <CourseManager courses={state.courses} onAddCourse={addCourse} onDeleteCourse={deleteCourse} />;
      case 'manage-certificates':
        return (
          <CertificateManager
            certificates={state.certificates || []}
            adminToken={adminToken}
            onAddCertificate={(newCert) => {
              setState(prev => {
                const existing = prev.certificates || [];
                if (existing.some(c => c.id === newCert.id)) return prev;
                const updated = [newCert, ...existing];
                localStorage.setItem('hogaan_certificates', JSON.stringify(updated));
                return { ...prev, certificates: updated };
              });
            }}
            onDeleteCertificate={(id) => {
              setState(prev => {
                const updated = (prev.certificates || []).filter(c => c.id !== id);
                localStorage.setItem('hogaan_certificates', JSON.stringify(updated));
                return { ...prev, certificates: updated };
              });
            }}
          />
        );
      case 'get-certificate':
        return (
          <GetCertificate
            certificates={state.certificates || []}
            onBack={() => setView('landing')}
          />
        );
      case 'ai-insights':
        return <AIInsights students={state.students} />;
      case 'student-chat':
        return (
          <div className="max-w-5xl mx-auto py-6">
            <div className="mb-6">
              <h1 className="text-3xl font-black text-[#10223d]">Community Chatroom</h1>
              <p className="text-slate-500 font-medium text-sm mt-1">Engage with students and instructors in real-time to practice English.</p>
            </div>
            <StudentChat
              activeUser={activeStudent ? { id: activeStudent.id, name: activeStudent.fullName, role: 'student' } : { id: 'admin', name: t('admin_user') || 'Main Admin', role: 'admin' }}
              onBack={() => setView('dashboard')}
              onRegisterRedirect={() => setView('public-register')}
              onLoginRedirect={() => setView('student-login')}
            />
          </div>
        );
      case 'public-chat':
        return (
          <div className="max-w-5xl mx-auto py-10 px-4 animate-in fade-in duration-300">
            <div className="mb-8 text-center md:text-left">
              <h1 className="text-3xl font-black text-[#10223d]">HOGAAN Public Chatroom</h1>
              <p className="text-slate-500 font-medium text-sm mt-1">Official English practice chatroom & AI Assistant of HOGAAN Academy.</p>
            </div>
            <StudentChat
              activeUser={activeStudent ? { id: activeStudent.id, name: activeStudent.fullName, role: 'student' } : null}
              onBack={() => setView('landing')}
              onRegisterRedirect={() => setView('public-register')}
              onLoginRedirect={() => setView('student-login')}
            />
          </div>
        );
      default:
        return <LandingPage onSelectView={setView} courses={state.courses} />;
    }
  };

  const isAdminView = ['dashboard', 'register', 'list', 'activity-log', 'ai-insights', 'pending-list', 'manage-courses', 'manage-certificates', 'student-chat', 'emails-log'].includes(state.view);

  if (isAdminView && !adminToken) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col relative">
        <AdminLogin
          onSuccess={(token, email) => {
            setAdminToken(token);
            setAdminEmail(email);
          }}
          onCancel={() => setView('landing')}
        />
        <OfflineIndicator />
      </div>
    );
  }

  if (!isAdminView) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col relative">
        <Navbar
          currentView={state.view}
          onSelectView={(v) => {
            if (v === 'landing') {
              setView('landing');
            } else {
              setView(v as AppState['view']);
            }
          }}
          onScrollToSection={(sectionId) => {
            if (state.view !== 'landing') {
              setState(prev => ({ ...prev, view: 'landing' }));
              setTimeout(() => {
                const element = document.getElementById(sectionId);
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }, 150);
            } else {
              const element = document.getElementById(sectionId);
              if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
              }
            }
          }}
          activeStudent={activeStudent}
          onLogout={() => {
            setActiveStudent(null);
            setView('landing');
          }}
        />
        <div className="flex-grow">
          {renderView()}
        </div>
        {showRegistrationNotice && state.view === 'landing' && (
          <RegistrationAnnouncementModal
            onRegisterNow={() => {
              setShowRegistrationNotice(false);
              setView('public-register');
            }}
            onLater={() => setShowRegistrationNotice(false)}
          />
        )}
        <OfflineIndicator />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 relative overflow-hidden">
      <div className="fixed top-6 right-6 z-[9999] flex flex-col space-y-4 max-w-sm w-full">
        {toasts.map(toast => (
          <div key={toast.id} className={`bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border-l-4 flex items-start space-x-4 animate-in slide-in-from-right-full duration-300 ${
            toast.type === 'error' ? 'border-rose-500' : 'border-[#B932B8]'
          }`}>
            <div className={`p-2 rounded-lg ${toast.type === 'error' ? 'bg-rose-500/20' : 'bg-[#B932B8]/20'}`}>
              <i className={`fas ${toast.type === 'error' ? 'fa-envelope-open-text text-rose-400' : 'fa-paper-plane text-[#B932B8]'}`}></i>
            </div>
            <div className="flex-1">
              <p className={`text-sm font-bold uppercase tracking-wider ${toast.type === 'error' ? 'text-rose-400' : 'text-[#B932B8]'}`}>
                {toast.type === 'error' ? 'Rejection Email Sent!' : 'Notification Sent!'}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">{toast.message}</p>
            </div>
            <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="text-slate-500 hover:text-white transition-colors">
              <i className="fas fa-times text-xs"></i>
            </button>
          </div>
        ))}
      </div>

      <Sidebar
        currentView={state.view}
        setView={setView}
        students={state.students}
        adminEmail={adminEmail}
        onAdminLogout={handleAdminLogout}
      />

      <main className="flex-1 md:ml-64 p-4 md:p-10 transition-all duration-300">
        <div className="md:hidden flex items-center justify-between mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setView('landing')}
              className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-[#B932B8] hover:bg-slate-50 transition-colors flex items-center justify-center active:scale-95"
              title={t('back_home')}
            >
              <i className="fas fa-arrow-left text-base"></i>
            </button>
            <h1 className="text-xl font-bold text-[#B932B8]">HOGAAN</h1>
          </div>
          <div className="flex space-x-1 overflow-x-auto pb-1">
            <button onClick={() => setView('dashboard')} className={`p-2 rounded-lg shrink-0 ${state.view === 'dashboard' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`}>
              <i className="fas fa-chart-pie font-bold"></i>
            </button>
            <button onClick={() => setView('pending-list')} className={`p-2 rounded-lg shrink-0 relative ${state.view === 'pending-list' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`}>
              <i className="fas fa-clock font-bold"></i>
              {state.students.filter(s => s.status === StudentStatus.PENDING).length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
            <button onClick={() => setView('manage-courses')} className={`p-2 rounded-lg shrink-0 ${state.view === 'manage-courses' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`}>
              <i className="fas fa-layer-group font-bold"></i>
            </button>
            <button onClick={() => setView('manage-certificates')} className={`p-2 rounded-lg shrink-0 ${state.view === 'manage-certificates' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`} title="Certificates">
              <i className="fas fa-certificate font-bold"></i>
            </button>
            <button onClick={() => setView('list')} className={`p-2 rounded-lg shrink-0 ${state.view === 'list' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`} title="Manage Students">
              <i className="fas fa-users font-bold"></i>
            </button>
            <button onClick={() => setView('activity-log')} className={`p-2 rounded-lg shrink-0 ${state.view === 'activity-log' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`} title="Activity Log">
              <i className="fas fa-stream font-bold"></i>
            </button>
            <button onClick={() => setView('emails-log')} className={`p-2 rounded-lg shrink-0 ${state.view === 'emails-log' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`} title="Sent Emails">
              <i className="fas fa-envelope-open-text font-bold"></i>
            </button>
            <button onClick={() => setView('student-chat')} className={`p-2 rounded-lg shrink-0 ${state.view === 'student-chat' ? 'bg-purple-100/50 text-[#B932B8]' : 'text-slate-400'}`}>
              <i className="fas fa-comments font-bold"></i>
            </button>
            <button onClick={handleAdminLogout} className="p-2 rounded-lg shrink-0 text-red-500" title="Admin Sign Out">
              <i className="fas fa-sign-out-alt font-bold"></i>
            </button>
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {renderView()}
        </div>

        <footer className="mt-20 pt-8 border-t border-slate-200 text-center text-slate-400 text-sm pb-10">
          <p>© {new Date().getFullYear()} HOGAAN English Language Academy. {t('all_rights_reserved')}</p>
        </footer>
      </main>
      <OfflineIndicator />
    </div>
  );
};

export default App;
