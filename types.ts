
export enum Gender {
  MALE = 'Lab',
  FEMALE = 'Dhadig'
}

export enum RegistrationType {
  PAID = 'Lacag ah',
  FREE = 'Free ah'
}

export enum StudentStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  BLOCKED = 'Blocked'
}

export interface AppNotification {
  id: string;
  studentId: string;
  studentName: string;
  message: string;
  timestamp: string;
  type: 'success' | 'error' | 'info';
}

export interface Course {
  id: string;
  title: string;
  teacher: string;
  description: string;
  icon: string;
  color: string;
  level: string;
  thumbnail?: string; // New field for base64 image data
  createdAt: string;
}

export interface Student {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: Gender;
  birthDate: string;
  address: string;
  country: string;
  registrationDate: string;
  registrationType: RegistrationType;
  amount?: string;
  currency?: 'USD' | 'ETB';
  paymentMethod?: string;
  paymentReference?: string;
  paymentReceiptUrl?: string;
  paymentVerifiedAt?: string;
  blockedAt?: string;
  blockedReason?: string;
  status: StudentStatus;
}

export interface ActivityEvent {
  id: string;
  type: 'REGISTERED' | 'APPROVED' | 'REJECTED' | 'BLOCKED' | 'UNBLOCKED' | 'DELETED' | 'LOGIN' | 'LOGIN_BLOCKED' | 'CHAT_MESSAGE' | 'CERTIFICATE_ISSUED';
  studentId?: string;
  studentName: string;
  studentEmail?: string;
  details: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'admin';
  text: string;
  timestamp: string;
  imageUrl?: string;
}

export interface CertificateRecord {
  id: string;
  code: string;
  studentName: string;
  courseTitle: string;
  level?: string;
  issueDate: string;
  imageUrl?: string;
  studentId?: string;
  courseId?: string;
  scorePercent?: number;
  autoIssued?: boolean;
  referenceNo?: string;
}

export interface AppState {
  students: Student[];
  courses: Course[];
  notifications: AppNotification[];
  certificates?: CertificateRecord[];
  messages?: ChatMessage[];
  view: 'landing' | 'dashboard' | 'register' | 'list' | 'pending-list' | 'ai-insights' | 'public-register' | 'public-success' | 'courses' | 'student-login' | 'admin-login' | 'activity-log' | 'manage-courses' | 'student-chat' | 'public-chat' | 'emails-log' | 'get-certificate' | 'manage-certificates';
}
