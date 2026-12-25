import React, { createContext, useContext, useState } from 'react';

export type LanguageType = 'en';

export const translations: Record<LanguageType, Record<string, string>> = {
  en: {
    app_name: "HOGAAN",
    dashboard: "Dashboard",
    pending_list: "Pending Requests",
    register: "Register Student",
    approved_students: "Approved Students",
    manage_courses: "Manage Courses",
    ai_insights: "AI Insights",
    log_out: "Log Out",
    admin_user: "Admin User",
    main_admin: "Main Admin",
    welcome_system: "Welcome to the HOGAAN English Language Learning Platform (A1–C2).",
    is_diiwaangali: "Register",
    is_diiwaangali_desc: "If you are a new student wanting to join the academy, fill out the registration form here.",
    biloow_hadda: "Start Now",
    gali_koorsooyinka: "Enter Courses",
    gali_koorsooyinka_desc: "If you are an already admitted student, log in to access your courses and lessons here.",
    fura_koorsooyinka: "Open Courses",
    maamulka: "Administration",
    maamulka_desc: "This section is for administrators to verify applications and view academy overview statistics.",
    gali_dashboard: "Enter Dashboard",
    all_rights_reserved: "All rights reserved.",
    student_auth: "Student Verification",
    student_auth_desc: "Enter your Email or Phone to access your courses.",
    email_phone: "Email / Phone",
    student_not_found: "Sorry, this student was not found in the system. Please register first.",
    student_pending: "Your application is still pending. Please wait until academy approval.",
    student_rejected: "Sorry, your application was rejected.",
    back_home: "Back to Home Page",
    go_back: "Back to Home",
    new_student: "New Student",
    fill_details: "Join the academy by completing the details below.",
    full_name: "Full Name",
    email: "Email",
    phone: "Phone",
    gender: "Gender",
    male: "Male",
    female: "Female",
    birth_date: "Date of Birth",
    address: "Address",
    country: "Country",
    registration_type: "Registration Type",
    paid: "Paid",
    free: "Free",
    amount: "Amount",
    currency: "Currency",
    add_student: "Add Student",
    submit_application: "Click here to submit your application",
    success_header: "Congratulations!",
    success_desc: "Your registration has been completed successfully. Your application will be reviewed by the administration.",
    active_approved_students: "Approved Active Students",
    official_student_list: "Official list of students registered in the system.",
    search_placeholder: "Search...",
    contact: "Contact",
    info: "Info",
    address_country: "Address / Country",
    payment: "Payment",
    date: "Date",
    cost: "Cost",
    pending_system_header: "Pending & Approval System",
    pending_system_desc: "Review pending student applications waiting for administrative approval below.",
    pending_search_placeholder: "Search name or phone...",
    no_pending_applications: "No pending applications to verify at the moment.",
    approve: "Approve",
    reject: "Reject",
    course_management_header: "Course Management",
    course_management_desc: "Add, modify, or delete courses offered by the academy.",
    add_new_course: "Add New Course",
    course_title: "Course Name",
    course_teacher: "Course Instructor",
    course_level: "Course Level",
    course_desc: "Course Description",
    icon: "Icon",
    icon_color: "Icon Color",
    thumbnail: "Thumbnail Image (Optional)",
    current_courses: "Current Active Courses",
    no_courses_found: "No courses found.",
    my_courses: "My Courses",
    welcome_education: "Welcome to your courses",
    teacher: "Instructor",
    level: "Level",
    desc: "Description",
    back: "Back",
    ai_insights_header: "AI Insights & Forecast",
    ai_insights_desc: "Leverage data analysis to uncover key student trends and insights.",
    total_students_registered: "Total registered students is",
    acceptance_rate: "Acceptance rate",
    get_ai_insights: "Get AI Insights",
    ai_considering_students: "Analyzing the following student list...",
    ai_analyzing: "AI is generating student insights...",
    overall: "Overall",
    system_overview: "Academy Dashboard",
    total_students: "Total Students",
    pending_approval: "Pending Approval",
    active_courses: "Active Courses",
    rejected_by_system: "Rejected from System",
    recent_notifications: "Recent Notifications",
    english: "English",
    confirm_reject: "Are you sure you want to reject this request?",
    confirm_delete_course: "Are you sure you want to delete this course?",
    gender_male: "Male",
    gender_female: "Female",
    reg_paid: "Paid",
    reg_free: "Free",
    menu_home: "Home",
    menu_about: "About Us",
    menu_service: "Courses",
    menu_contact: "Contact Us",
    menu_login: "Login",
    menu_register: "Register"
  }
};

interface LanguageContextProps {
  language: LanguageType;
  setLanguage: (lang: LanguageType) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language] = useState<LanguageType>('en');

  const setLanguage = (_lang: LanguageType) => {
    localStorage.setItem('hogaan_language', 'en');
  };

  const t = (key: string): string => {
    return translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
