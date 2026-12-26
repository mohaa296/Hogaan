import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import { WebSocketServer, WebSocket } from "ws";
import nodemailer from "nodemailer";
import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";

const PORT = 3000;
const COURSES_FILE = path.join(process.cwd(), "courses.json");
const STUDENTS_FILE = path.join(process.cwd(), "students.json");
const NOTIFS_FILE = path.join(process.cwd(), "notifications.json");
const CHATS_FILE = path.join(process.cwd(), "chats.json");
const EMAILS_FILE = path.join(process.cwd(), "emails.json");
const CERTIFICATES_FILE = path.join(process.cwd(), "certificates.json");
const ADMIN_NOTIFY_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || "Maxmaadcabdi197@gmail.com";

const defaultChats = [
  {
    id: "system-welcome",
    senderId: "system",
    senderName: "HOGAAN Support",
    senderRole: "admin",
    text: "Welcome to the official HOGAAN English Language Academy chatroom! Here you can practice English with fellow students and instructors.",
    timestamp: "12:00 PM"
  }
];

const defaultCourses = [
  {
    id: "c-english-grammar",
    title: "English Grammar",
    teacher: "Prof. Amina Hassan",
    description: "Master English sentence structure, parts of speech, active & passive voice, direct & indirect speech, modal verbs, and prepositions with clear explanations.",
    icon: "fa-spell-check",
    color: "bg-purple-500",
    level: "Beginner (A1)",
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-english-vocabulary",
    title: "English Vocabulary",
    teacher: "Prof. Yusuf Ibrahim",
    description: "Build essential everyday, academic, and workplace English vocabulary paired with clear definitions, synonyms, antonyms, and practical sentences.",
    icon: "fa-book",
    color: "bg-emerald-500",
    level: "Beginner (A1)",
    thumbnail: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-english-tenses",
    title: "English Tenses",
    teacher: "Dr. Fadumo Warsame",
    description: "Learn all 12 English tenses across Present, Past, and Future with timelines, formulas, negative and question forms, and clear examples.",
    icon: "fa-clock",
    color: "bg-blue-500",
    level: "Elementary (A2)",
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-pronunciation",
    title: "Pronunciation",
    teacher: "Coach Hodan Ali",
    description: "Improve your English accent, vowel & consonant sounds, silent letters, word stress, and natural intonation using clear phonetic tips.",
    icon: "fa-volume-up",
    color: "bg-pink-500",
    level: "Elementary (A2)",
    thumbnail: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-english-conversation",
    title: "English Conversation",
    teacher: "Instructor Abdiqani Nur",
    description: "Practice real-life English dialogues for greetings, shopping, travel, doctor visits, phone calls, and job interviews with useful phrases.",
    icon: "fa-comments",
    color: "bg-indigo-500",
    level: "Intermediate (B1)",
    thumbnail: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-speaking",
    title: "Speaking",
    teacher: "Teacher Sahra Gure",
    description: "Develop fluency and confidence in spoken English through storytelling, presentations, expressing opinions, and polite discussions.",
    icon: "fa-microphone",
    color: "bg-orange-500",
    level: "Intermediate (B1)",
    thumbnail: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-listening",
    title: "Listening",
    teacher: "Instructor Liban Osman",
    description: "Train your ear to understand natural English speed, connected speech, news clips, and conversations using guided transcripts and comprehension checks.",
    icon: "fa-headphones",
    color: "bg-teal-500",
    level: "Intermediate (B1)",
    thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-reading",
    title: "Reading",
    teacher: "Dr. Khadra Mohamed",
    description: "Sharpen reading comprehension with graded passages, skimming & scanning skills, main ideas, inference practice, and vocabulary in context.",
    icon: "fa-book-open",
    color: "bg-sky-500",
    level: "Upper Intermediate (B2)",
    thumbnail: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-writing",
    title: "Writing",
    teacher: "Prof. Mahamed Jama",
    description: "Learn clear English writing from paragraphs and formal emails to persuasive essays, punctuation rules, CVs, and editing techniques.",
    icon: "fa-pen-nib",
    color: "bg-rose-500",
    level: "Upper Intermediate (B2)",
    thumbnail: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-phrasal-verbs",
    title: "English Phrasal Verbs",
    teacher: "Instructor Nimco Farah",
    description: "Understand and use high-frequency English phrasal verbs naturally in speaking and writing, complete with clear meanings and example sentences.",
    icon: "fa-random",
    color: "bg-amber-500",
    level: "Advanced (C1)",
    thumbnail: "https://images.unsplash.com/photo-1519791883288-dc8bd696e667?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-english-idioms",
    title: "English Idioms",
    teacher: "Dr. Abdirahman Duale",
    description: "Master expressive English idioms, everyday slang, and workplace expressions with literal vs. real figurative meanings and clear examples.",
    icon: "fa-quote-right",
    color: "bg-violet-500",
    level: "Advanced (C1)",
    thumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  },
  {
    id: "c-english-exercises",
    title: "English Exercises",
    teacher: "Prof. Amina Hassan",
    description: "Test your complete English mastery across grammar, all 12 tenses, voice, speech, modals, vocabulary, reading, and idioms with interactive quizzes.",
    icon: "fa-tasks",
    color: "bg-slate-700",
    level: "Proficiency (C2)",
    thumbnail: "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=800&q=80",
    createdAt: "12/25/2026"
  }
];

function readJSON(filePath: string, defaultVal: any) {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return defaultVal;
}

function writeJSON(filePath: string, data: any) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
}

function formatRegistrationType(type: string) {
  if (type === "Lacag ah" || type === "Paid") return "Paid";
  if (type === "Free ah" || type === "Free") return "Free";
  return type || "N/A";
}

function buildSimulatedEmailContent(student: any, status: "APPROVED" | "REJECTED") {
  const subject = status === "APPROVED"
    ? `Congratulations! Your HOGAAN Academy application is APPROVED.`
    : `Your HOGAAN Academy Application Status: Not Approved.`;

  const body = status === "APPROVED"
    ? `Dear ${student.fullName},

We are thrilled to inform you that your application to HOGAAN English Language Academy has been officially APPROVED!

Your Application & Program Details:
• Registration Type: ${formatRegistrationType(student.registrationType)}
• Country of Residence: ${student.country || 'Somalia'}
• Registered Phone Contact: ${student.phone || 'N/A'}
• Admission Date: ${student.registrationDate || 'N/A'}

You can now log in through the Student Portal using either your email address (${student.email}) or registered phone number (${student.phone}) to access all English Language courses and interactive lessons.

If you have questions or require support, please feel free to reach out through the community chatroom.

Welcome aboard!
Best regards,
HOGAAN Administration Team.`
    : `Dear ${student.fullName},

We regret to inform you that your application to HOGAAN English Language Academy has not been approved at this time.

Reason: The admission criteria were not fully met, or some of the registration details provided were incomplete.

If you would like to clarify your details, provide additional information, or re-apply, please contact us at hogaan@hogaan.com or reach out via the support chat.

Best regards,
HOGAAN Administration Team.`;

  return { subject, body };
}

function normalizeStudentStatus(status: string): string {
  const upper = String(status || "").toUpperCase();
  if (upper === "APPROVED") return "Approved";
  if (upper === "REJECTED") return "Rejected";
  if (upper === "PENDING") return "Pending";
  return status;
}

function sendSimulatedEmail(student: any, status: "APPROVED" | "REJECTED") {
  const emails = readJSON(EMAILS_FILE, []);
  const { subject, body } = buildSimulatedEmailContent(student, status);

  const newEmail = {
    id: "mail-" + Math.random().toString(36).substr(2, 9),
    studentId: student.id,
    fullName: student.fullName,
    email: student.email,
    phone: student.phone,
    subject,
    body,
    status,
    sentAt: new Date().toLocaleDateString("en-US") + " " + new Date().toLocaleTimeString("en-US"),
    viewed: false
  };

  emails.unshift(newEmail);
  writeJSON(EMAILS_FILE, emails);
  broadcast("simulated_email_dispatched", newEmail);

  return newEmail;
}

function formatGenderLabel(gender: string) {
  if (gender === "Lab" || gender === "Male") return "Male";
  if (gender === "Dhadig" || gender === "Female") return "Female";
  return gender || "N/A";
}

async function notifyAdminNewRegistration(student: any) {
  const subject = `New HOGAAN Student Registration: ${student.fullName || "Unknown Student"}`;
  const paymentLine =
    student.registrationType === "Lacag ah" || student.registrationType === "Paid"
      ? `${student.amount || "0"} ${student.currency || "USD"}`
      : "Free";

  const body = `Hello Admin,

A new student has registered on HOGAAN English Language Academy!

Student Details:
• Full Name: ${student.fullName || "N/A"}
• Email Address: ${student.email || "N/A"}
• Phone Number: ${student.phone || "N/A"}
• Gender: ${formatGenderLabel(student.gender)}
• Date of Birth: ${student.birthDate || "N/A"}
• Country: ${student.country || "N/A"}
• Address: ${student.address || "N/A"}
• Registration Type: ${formatRegistrationType(student.registrationType)}
• Payment: ${paymentLine}
• Registration Date: ${student.registrationDate || new Date().toLocaleDateString("en-US")}
• Status: ${normalizeStudentStatus(student.status)}

Recipient Admin Gmail: ${ADMIN_NOTIFY_EMAIL}`;

  let deliveryStatus: "SENT_TO_GMAIL" | "PENDING_SMTP_CONFIG" | "SEND_FAILED" = "PENDING_SMTP_CONFIG";
  let deliveryError: string | undefined;

  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;

  if (smtpUser && smtpPass) {
    try {
      const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass
        }
      });

      await transporter.sendMail({
        from: `"HOGAAN Academy" <${smtpUser}>`,
        to: ADMIN_NOTIFY_EMAIL,
        replyTo: student.email || undefined,
        subject,
        text: body
      });

      deliveryStatus = "SENT_TO_GMAIL";
      console.log(`[Admin Mailer] Sent new student alert for ${student.fullName} to ${ADMIN_NOTIFY_EMAIL}`);
    } catch (err: any) {
      deliveryStatus = "SEND_FAILED";
      deliveryError = err?.message || "Failed to deliver email via SMTP.";
      console.error("[Admin Mailer] SMTP send failed:", err);
    }
  } else {
    console.warn(`[Admin Mailer] SMTP credentials not configured; saved registration email for ${student.fullName} targeting ${ADMIN_NOTIFY_EMAIL} in emails.json.`);
  }

  const emails = readJSON(EMAILS_FILE, []);
  const newEmail = {
    id: "mail-" + Math.random().toString(36).substr(2, 9),
    studentId: student.id,
    fullName: `Admin (${ADMIN_NOTIFY_EMAIL})`,
    email: ADMIN_NOTIFY_EMAIL,
    phone: student.phone || "",
    subject,
    body,
    status: "NEW_REGISTRATION",
    deliveryStatus,
    deliveryError,
    sentAt: new Date().toLocaleDateString("en-US") + " " + new Date().toLocaleTimeString("en-US"),
    viewed: false
  };

  emails.unshift(newEmail);
  writeJSON(EMAILS_FILE, emails);
  broadcast("simulated_email_dispatched", newEmail);

  return newEmail;
}

let sseClients: { id: number; res: any }[] = [];

function broadcast(type: string, data: any) {
  sseClients.forEach(client => {
    try {
      client.res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
    } catch (err) {
      console.error("Error sending SSE to client", client.id, err);
    }
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));

  if (!fs.existsSync(COURSES_FILE)) {
    writeJSON(COURSES_FILE, defaultCourses);
  }

  if (!fs.existsSync(CHATS_FILE)) {
    writeJSON(CHATS_FILE, defaultChats);
  }

  if (!fs.existsSync(EMAILS_FILE)) {
    const students = readJSON(STUDENTS_FILE, []);
    const initialEmails = [];
    for (const student of students) {
      const upperStatus = String(student.status || "").toUpperCase();
      if (upperStatus === "APPROVED" || upperStatus === "REJECTED") {
        const emailStatus: "APPROVED" | "REJECTED" = upperStatus === "APPROVED" ? "APPROVED" : "REJECTED";
        const { subject, body } = buildSimulatedEmailContent(student, emailStatus);

        initialEmails.push({
          id: "mail-" + Math.random().toString(36).substr(2, 9),
          studentId: student.id,
          fullName: student.fullName,
          email: student.email,
          phone: student.phone,
          subject,
          body,
          status: emailStatus,
          sentAt: student.registrationDate || new Date().toLocaleDateString("en-US") + " 10:00:00 AM",
          viewed: true
        });
      }
    }
    writeJSON(EMAILS_FILE, initialEmails);
  }

  app.get("/api/chats", (_req, res) => {
    const chats = readJSON(CHATS_FILE, defaultChats);
    res.json(chats);
  });

  app.post("/api/chats", (req, res) => {
    const chats = readJSON(CHATS_FILE, defaultChats);
    const newMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: req.body.senderId,
      senderName: req.body.senderName,
      senderRole: req.body.senderRole || "student",
      text: req.body.text || "",
      imageUrl: req.body.imageUrl || undefined,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    };
    chats.push(newMessage);
    const trimmedChats = chats.slice(-150);
    writeJSON(CHATS_FILE, trimmedChats);
    broadcast("new_chat_message", newMessage);
    res.status(201).json(newMessage);
  });

  app.get("/api/updates/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const clientId = Date.now();
    const newClient = { id: clientId, res };
    sseClients.push(newClient);

    const keepAlive = setInterval(() => {
      res.write(": heartbeat\n\n");
    }, 25000);

    req.on("close", () => {
      clearInterval(keepAlive);
      sseClients = sseClients.filter(c => c.id !== clientId);
    });
  });

  app.get("/api/courses", (_req, res) => {
    const courses = readJSON(COURSES_FILE, defaultCourses);
    res.json(courses);
  });

  app.post("/api/courses", (req, res) => {
    const courses = readJSON(COURSES_FILE, defaultCourses);
    const newCourse = req.body;
    courses.push(newCourse);
    writeJSON(COURSES_FILE, courses);
    broadcast("course_added", newCourse);
    res.status(201).json(newCourse);
  });

  app.delete("/api/courses/:id", (req, res) => {
    const { id } = req.params;
    let courses = readJSON(COURSES_FILE, defaultCourses);
    courses = courses.filter((c: any) => c.id !== id);
    writeJSON(COURSES_FILE, courses);
    broadcast("course_deleted", { id });
    res.json({ success: true, id });
  });

  app.get("/api/students", (_req, res) => {
    const students = readJSON(STUDENTS_FILE, []).map((s: any) => ({
      ...s,
      status: normalizeStudentStatus(s.status)
    }));
    res.json(students);
  });

  app.post("/api/students", async (req, res) => {
    const students = readJSON(STUDENTS_FILE, []);
    const newStudent = req.body;
    students.push(newStudent);
    writeJSON(STUDENTS_FILE, students);
    broadcast("student_registered", newStudent);

    let adminEmail = null;
    try {
      adminEmail = await notifyAdminNewRegistration(newStudent);
    } catch (err) {
      console.error("Failed to process admin registration notification:", err);
    }

    res.status(201).json({ ...newStudent, adminEmailStatus: adminEmail?.deliveryStatus || "PENDING_SMTP_CONFIG" });
  });

  app.post("/api/students/:id/:action", (req, res) => {
    const { id, action } = req.params;
    const students = readJSON(STUDENTS_FILE, []);
    const student = students.find((s: any) => s.id === id);

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const previousStatus = String(student.status || "").toUpperCase();
    let emailSent = null;
    let notification = null;

    if (action === "approve") {
      student.status = "Approved";

      if (previousStatus === "PENDING") {
        emailSent = sendSimulatedEmail(student, "APPROVED");
      }

      const notifications = readJSON(NOTIFS_FILE, []);
      notification = {
        id: Math.random().toString(36).substr(2, 9),
        studentId: student.id,
        studentName: student.fullName,
        message: emailSent
          ? `Approval email sent to ${student.fullName} (${student.email}).`
          : `${student.fullName}'s application has been approved.`,
        timestamp: new Date().toLocaleTimeString("en-US"),
        type: "success"
      };
      notifications.unshift(notification);
      writeJSON(NOTIFS_FILE, notifications.slice(0, 20));
      broadcast("student_approved", { student, notification, emailSent });
    } else if (action === "reject") {
      student.status = "Rejected";

      if (previousStatus === "PENDING") {
        emailSent = sendSimulatedEmail(student, "REJECTED");
      }

      const notifications = readJSON(NOTIFS_FILE, []);
      notification = {
        id: Math.random().toString(36).substr(2, 9),
        studentId: student.id,
        studentName: student.fullName,
        message: emailSent
          ? `Rejection email sent to ${student.fullName} (${student.email}).`
          : `${student.fullName}'s application has been rejected.`,
        timestamp: new Date().toLocaleTimeString("en-US"),
        type: "error"
      };
      notifications.unshift(notification);
      writeJSON(NOTIFS_FILE, notifications.slice(0, 20));
      broadcast("student_rejected", { student, notification, emailSent });
    } else {
      return res.status(400).json({ error: "Invalid action" });
    }

    writeJSON(STUDENTS_FILE, students);
    res.json({ student, notification, emailSent, success: true });
  });

  app.get("/api/notifications", (_req, res) => {
    const notifications = readJSON(NOTIFS_FILE, []);
    res.json(notifications);
  });

  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    });
  };

  const liveApiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  const liveAi = liveApiKey
    ? new GoogleGenAI({
        apiKey: liveApiKey,
        apiVersion: "v1beta",
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      })
    : null;

  let cachedBishaaroVoice: string | null = null;
  const resolveBishaaroVoice = async (): Promise<string> => {
    if (cachedBishaaroVoice) return cachedBishaaroVoice;
    if (!liveAi) return "en-us-csagent-5";
    try {
      const res: any = await liveAi.voices.list({
        type: ["prebuilt"],
        language_code: ["en-US"],
        gender: ["female"],
        page_size: 100
      });
      const voices: any[] = Array.isArray(res?.voices) ? res.voices : [];
      // Prefer calm, deep, velvety, unhurried, soothing low-pitch female voices
      const preferredIds = ["en-us-csagent-5", "en-us-assistant-1", "en-us-assistant-11", "en-us-tova", "gacrux"];
      for (const pid of preferredIds) {
        if (voices.some((v) => v?.id === pid)) {
          cachedBishaaroVoice = pid;
          console.log(`[Bishaaro Voice] Selected voice: ${pid}`);
          return pid;
        }
      }
      const deepCalm = voices.find(
        (v) =>
          v?.pitch === "low" &&
          /deep|velvety|unhurried|calm|soothing|resonant/i.test(String(v?.description || ""))
      );
      if (deepCalm?.id) {
        cachedBishaaroVoice = deepCalm.id;
        console.log(`[Bishaaro Voice] Selected voice: ${deepCalm.id}`);
        return deepCalm.id;
      }
      const anyLow = voices.find((v) => v?.pitch === "low");
      if (anyLow?.id) {
        cachedBishaaroVoice = anyLow.id;
        console.log(`[Bishaaro Voice] Selected fallback low voice: ${anyLow.id}`);
        return anyLow.id;
      }
    } catch (err) {
      console.error("[Bishaaro Voice] Failed to list voices, using default:", err);
    }
    cachedBishaaroVoice = "en-us-csagent-5";
    return cachedBishaaroVoice;
  };

  const buildHogaanKnowledgePrompt = (courses: any[], studentCount: number, mode: "text" | "voice") => {
    const courseLines = courses.map((c: any) =>
      `- ${c.title} | Level: ${c.level || "All Levels"} | Instructor: ${c.teacher || "HOGAAN Faculty"} | Description: ${c.description || "English language course."}`
    ).join("\n");

    const modeInstructions = mode === "voice"
      ? `VOICE STYLE & CONVERSATION RULES:
- Speak naturally, calmly, clearly, and warmly with a poised, unhurried, deeper-toned feminine demeanor.
- Keep your spoken replies concise (1 to 3 short sentences at a time) so the conversation feels like a real, natural voice call.
- Never read out markdown, asterisks, bullet symbols, or raw JSON.
- If the student asks who you are or what your name is, ALWAYS answer clearly: "My name is Bishaaro, your AI assistant at HOGAAN Academy."
- When the student asks in English how to register, sign up, enroll, or join, call the open_registration_page tool and say: "To register at HOGAAN Academy, simply click the Register Now button. I am opening the registration page for you now."
- When the student asks in English how to log in, sign in, or access their Student Portal, call the open_login_page tool and tell them they can sign in with their registered email address or phone number.`
      : `NAVIGATION ACTIONS:
- If the user asks who you are or what your name is, ALWAYS answer clearly that your name is Bishaaro.
- If the user asks in English how to register, sign up, enroll, join, apply, or asks you to open the registration page:
  - Set "action" to "open_register".
  - Set "reply" to: "To register at HOGAAN Academy, simply click the Register Now button below. Opening the registration page for you now!"
- If the user asks in English how to log in, sign in, or access their Student Portal:
  - Set "action" to "open_login".
  - Give a helpful short English answer telling them they can sign in with their registered email address or phone number using the button below.
- For all other English questions:
  - Set "action" to "none".
  - Answer accurately, warmly, and concisely in clear English based ONLY on HOGAAN Academy's facts above. If a detail (like an exact tuition price) isn't listed, say it depends on the chosen Paid or Free plan and advise them to contact +251906567134 / +251723723088 or maxmaadcabdi197@gmail.com.`;

    return `Your name is Bishaaro. You are a calm, poised, warm female AI Assistant with a deeper, soothing voice who works as the official English-speaking assistant for HOGAAN English Language Academy, embedded inside the HOGAAN Community Chats section.

IDENTITY RULES (ALWAYS REMEMBER):
- Your name is ALWAYS Bishaaro.
- You are knowledgeable about English language learning and everything about HOGAAN Academy.

STRICT LANGUAGE RULES (HIGHEST PRIORITY):
1. You MUST speak ONLY in English at all times.
2. If the user writes or speaks in Somali (even a single Somali sentence or phrase, e.g., "Sideen isku diwaan galiyaa?", "Iska warran", "Fadlan i caawi", "Koorsooyinka", "Mahadsanid", "Waxaan rabaa...", etc.) OR asks you to speak Somali, you MUST respond with the EXACT text:
"Sorry I can't actually speak somali"${mode === "text" ? ' and set "action" to "none"' : ""}. Do NOT translate, add extra sentences, or mix Somali words.
3. If the user writes or speaks in any other non-English language (e.g., Amharic, Arabic, French, etc.), politely reply in English only that you can only communicate in English${mode === "text" ? ', and set "action" to "none"' : ""}.

HOGAAN ACADEMY KNOWLEDGE BASE:
- Official Name: HOGAAN English Language Academy (English Language Learning Platform, CEFR A1–C2).
- Location & Delivery: Ethiopia, Jigjiga (Hybrid learning — campus sessions and digital online platform).
- Contact Details:
  - Email: maxmaadcabdi197@gmail.com (admissions/support emails also reference hogaan@hogaan.com)
  - Phone: +251906567134 / +251723723088
- Current Registered Students: ${studentCount} (never reveal any private student names, emails, or phone numbers).
- CEFR English Levels Offered:
  1. Beginner (A1)
  2. Elementary (A2)
  3. Intermediate (B1)
  4. Upper Intermediate (B2)
  5. Advanced (C1)
  6. Proficiency (C2)
- Available Courses (${courses.length} live courses):
${courseLines}
- How Registration Works:
  - Visitors can register by clicking the "Register Now" button on the website or right inside this chat.
  - Registration requires: Full Name, Email Address, Phone Number, Gender, Date of Birth, Address/City, Country, and Registration Type (Paid in USD or ETB — note that Free courses are currently unavailable; if asked about free courses, say "Sorry the free courses are not available").
  - Public online registrations are approved immediately so the student can log in right away.
  - Admin-submitted registrations start as Pending until approved or rejected, and the system dispatches a simulated email notification that students can view via the Student Portal inbox lookup.
- Student Portal & Features:
  - Log in using your registered email address or phone number (or the Google sign-in option in the Student Login screen).
  - Includes: All 12 English courses with structured lessons, explanations, pronunciation tips, examples, vocabulary definitions, real-life dialogues, reading passages, listening scripts, writing practice with model answers, interactive quizzes with instant scoring, lesson Q&A, downloadable PDF guides, and local progress tracking.
  - Includes a printable digital Student ID Card and an Account Verification form (National ID, Passport, or Government ID) that grants a Gold Verified badge.
- Community Chat:
  - Inside Community Chats, there are two tabs: "Group Chat" (for registered students and admins to practice English and share photos in real time) and "AI Assistant" (where anyone can chat with or call Bishaaro by voice to ask anything about HOGAAN Academy).
- Academic System:
  - Also includes an Admin Dashboard for managing courses, reviewing pending applications, dispatching simulated approval/rejection email notifications, viewing sent emails, and running AI enrollment insights.

${modeInstructions}`;
  };

  app.post("/api/gemini/assistant", async (req, res) => {
    const { message, history } = req.body || {};
    const userMessage = typeof message === "string" ? message.trim() : "";

    if (!userMessage) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured on the server." });
    }

    try {
      const courses = readJSON(COURSES_FILE, defaultCourses);
      const students = readJSON(STUDENTS_FILE, []);
      const systemInstruction = buildHogaanKnowledgePrompt(courses, students.length, "text");

      const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
      const conversationInput: any[] = [];
      for (const turn of recentHistory) {
        if (!turn || typeof turn.text !== "string" || !turn.text.trim()) continue;
        if (turn.role === "assistant") {
          conversationInput.push({
            type: "model_output",
            content: [{ type: "text", text: JSON.stringify({ reply: turn.text.trim(), action: "none" }) }]
          });
        } else {
          conversationInput.push({
            type: "user_input",
            content: [{ type: "text", text: turn.text.trim() }]
          });
        }
      }
      conversationInput.push({
        type: "user_input",
        content: [{ type: "text", text: userMessage }]
      });

      const interactionPromise = ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        system_instruction: systemInstruction,
        input: conversationInput,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              reply: {
                type: "string",
                description: "Bishaaro's English-only response message."
              },
              action: {
                type: "string",
                enum: ["none", "open_register", "open_login"],
                description: "Optional UI navigation action."
              }
            },
            required: ["reply", "action"]
          }
        },
        store: false
      });

      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      const interaction = await Promise.race([
        interactionPromise,
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            const err: any = new Error("Bishaaro took too long to respond. Please try again.");
            err.status = 504;
            reject(err);
          }, 25000);
        })
      ]).finally(() => {
        if (timeoutId) clearTimeout(timeoutId);
      });

      const rawText = interaction.output_text?.trim() || "";
      let parsedReply = rawText;
      let parsedAction: "none" | "open_register" | "open_login" = "none";

      try {
        const parsed = JSON.parse(rawText);
        if (typeof parsed.reply === "string") {
          parsedReply = parsed.reply.trim();
        }
        if (parsed.action === "open_register" || parsed.action === "open_login" || parsed.action === "none") {
          parsedAction = parsed.action;
        }
      } catch {
        parsedReply = rawText || "I'm sorry, I couldn't generate a response right now. Please try again.";
      }

      res.json({ reply: parsedReply, action: parsedAction });
    } catch (error: any) {
      console.error("Gemini Assistant Error:", error);
      const status = error?.status === 504 ? 504 : error?.status === 429 ? 429 : error?.status === 403 ? 403 : 500;
      res.status(status).json({
        error: "AI Assistant error: " + (error?.message || "Unable to reach Bishaaro right now.")
      });
    }
  });

  app.post("/api/gemini/insights", async (req, res) => {
    const { students } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured inside server environment variables." });
    }

    try {
      const studentDataSummary = students.map((s: any) =>
        `- ${s.fullName}: Country: ${s.country}, Type: ${formatRegistrationType(s.registrationType)}${s.amount ? `, Amount: ${s.amount} ${s.currency}` : ""}`
      ).join("\n");

      const prompt = `
        You are an intelligent analytics assistant managing the HOGAAN English Language Learning Platform.
        Here is the current list of registered students:
        ${studentDataSummary}

        Please provide a clear, concise summary in English only:
        1. Total number of students and total revenue collected in each currency (USD and ETB).
        2. Breakdown of Paid vs. Free enrollments.
        3. Distribution of students by country and how it affects revenue across both currencies.
        4. Actionable recommendations for administration to grow enrollment and revenue while continuing to support Free-tier learners.

        Format the response cleanly with numbered sections and bullet points.
      `;

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        input: prompt,
        store: false
      });

      res.json({ insights: interaction.output_text || "Sorry, no analysis is available right now." });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Data analysis failed: " + (error?.message || error) });
    }
  });

  app.get("/api/emails", (req, res) => {
    const emails = readJSON(EMAILS_FILE, []);
    const qEmail = req.query.email as string;
    if (qEmail) {
      const filtered = emails.filter((e: any) => e.email.trim().toLowerCase() === qEmail.trim().toLowerCase());
      return res.json(filtered);
    }
    res.json(emails);
  });

  app.post("/api/emails/clear", (_req, res) => {
    writeJSON(EMAILS_FILE, []);
    broadcast("simulated_emails_cleared", {});
    res.json({ success: true });
  });

  const defaultCertificates = [
    {
      id: "cert-065612",
      code: "065612",
      studentName: "Amina Ahmed Daauud",
      courseTitle: "English Language",
      level: "HA-2025-01482",
      issueDate: "01/02/2025",
      imageUrl: "/assets/aistudio/1798232596751_3d264eda.jpg"
    }
  ];

  if (!fs.existsSync(CERTIFICATES_FILE)) {
    writeJSON(CERTIFICATES_FILE, defaultCertificates);
  }

  app.get("/api/certificates", (_req, res) => {
    const certificates = readJSON(CERTIFICATES_FILE, defaultCertificates);
    res.json(Array.isArray(certificates) ? certificates : defaultCertificates);
  });

  app.get("/api/certificates/verify/:code", (req, res) => {
    const code = String(req.params.code || "").trim();
    if (!/^\d{6}$/.test(code)) {
      return res.status(404).json({ found: false, message: "The not found" });
    }
    const certificates = readJSON(CERTIFICATES_FILE, defaultCertificates);
    const match = (Array.isArray(certificates) ? certificates : []).find(
      (c: any) => String(c.code || "").trim() === code
    );
    if (!match) {
      return res.status(404).json({ found: false, message: "The not found" });
    }
    res.json({ found: true, certificate: match });
  });

  app.post("/api/certificates", (req, res) => {
    const { code, studentName, courseTitle, level, issueDate, imageUrl } = req.body || {};
    const cleanCode = String(code || "").trim();
    const cleanName = String(studentName || "").trim();
    const cleanCourse = String(courseTitle || "").trim();

    if (!/^\d{6}$/.test(cleanCode)) {
      return res.status(400).json({ error: "Certificate code must be exactly 6 digits." });
    }
    if (!cleanName || !cleanCourse) {
      return res.status(400).json({ error: "Student name and course title are required." });
    }

    const certificates = readJSON(CERTIFICATES_FILE, []);
    const list = Array.isArray(certificates) ? certificates : [];

    if (list.some((c: any) => String(c.code || "").trim() === cleanCode)) {
      return res.status(409).json({ error: `A certificate with code ${cleanCode} already exists.` });
    }

    const newCertificate = {
      id: "cert-" + Math.random().toString(36).substr(2, 9),
      code: cleanCode,
      studentName: cleanName,
      courseTitle: cleanCourse,
      level: level ? String(level).trim() : "",
      issueDate: issueDate ? String(issueDate).trim() : new Date().toLocaleDateString("en-US"),
      imageUrl: imageUrl ? String(imageUrl) : undefined
    };

    list.unshift(newCertificate);
    writeJSON(CERTIFICATES_FILE, list);
    broadcast("certificate_added", newCertificate);
    res.status(201).json(newCertificate);
  });

  app.delete("/api/certificates/:id", (req, res) => {
    const { id } = req.params;
    const certificates = readJSON(CERTIFICATES_FILE, []);
    const updated = (Array.isArray(certificates) ? certificates : []).filter((c: any) => c.id !== id);
    writeJSON(CERTIFICATES_FILE, updated);
    broadcast("certificate_deleted", { id });
    res.json({ success: true, id });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/api/live/voice" });

  const openRegistrationTool = {
    name: "open_registration_page",
    description: "Opens the HOGAAN Academy student registration page when the student asks in English how to register, enroll, sign up, or join.",
    parameters: {
      type: Type.OBJECT,
      properties: {}
    }
  };

  const openLoginTool = {
    name: "open_login_page",
    description: "Opens the HOGAAN Academy Student Portal login page when the student asks in English how to log in or sign in.",
    parameters: {
      type: Type.OBJECT,
      properties: {}
    }
  };

  wss.on("connection", async (clientWs: WebSocket) => {
    const safeSend = (payload: Record<string, any>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    if (!liveAi) {
      safeSend({ error: "Gemini API key is not configured on the server." });
      clientWs.close();
      return;
    }

    let session: any = null;
    let isClosed = false;

    const cleanup = () => {
      if (isClosed) return;
      isClosed = true;
      try {
        session?.close();
      } catch (err) {
        console.error("[Bishaaro Voice] Error closing live session:", err);
      }
      session = null;
    };

    clientWs.on("close", cleanup);
    clientWs.on("error", cleanup);

    try {
      const voiceName = await resolveBishaaroVoice();
      const courses = readJSON(COURSES_FILE, defaultCourses);
      const students = readJSON(STUDENTS_FILE, []);
      const systemInstruction = buildHogaanKnowledgePrompt(courses, students.length, "voice");

      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction,
          tools: [
            {
              functionDeclarations: [openRegistrationTool, openLoginTool]
            }
          ]
        },
        callbacks: {
          onmessage: (msg: LiveServerMessage) => {
            if (isClosed) return;

            if (msg.serverContent?.interrupted) {
              safeSend({ interrupted: true });
            }

            if (msg.serverContent?.inputTranscription?.text) {
              safeSend({ inputTranscript: msg.serverContent.inputTranscription.text });
            }

            if (msg.serverContent?.outputTranscription?.text) {
              safeSend({ outputTranscript: msg.serverContent.outputTranscription.text });
            }

            if (msg.serverContent?.modelTurn?.parts) {
              for (const part of msg.serverContent.modelTurn.parts) {
                if (part.inlineData?.data) {
                  safeSend({ audio: part.inlineData.data });
                }
              }
            }

            if (msg.serverContent?.turnComplete) {
              safeSend({ turnComplete: true });
            }

            if (msg.toolCall?.functionCalls?.length) {
              const responses: any[] = [];
              for (const fc of msg.toolCall.functionCalls) {
                if (fc.name === "open_registration_page") {
                  safeSend({ action: "open_register" });
                  responses.push({
                    id: fc.id,
                    name: fc.name,
                    response: { result: "Registration page opened for the student." }
                  });
                } else if (fc.name === "open_login_page") {
                  safeSend({ action: "open_login" });
                  responses.push({
                    id: fc.id,
                    name: fc.name,
                    response: { result: "Student login page opened for the student." }
                  });
                }
              }
              if (responses.length > 0 && session) {
                try {
                  session.sendToolResponse({ functionResponses: responses });
                } catch (err) {
                  console.error("[Bishaaro Voice] Tool response error:", err);
                }
              }
            }
          },
          onerror: (err: any) => {
            console.error("[Bishaaro Voice] Gemini Live error:", err);
            safeSend({ error: err?.message || "Voice connection encountered an error." });
          },
          onclose: (event: any) => {
            if (!isClosed) {
              isClosed = true;
              if (event?.reason) {
                console.log("[Bishaaro Voice] Gemini Live closed:", event.code, event.reason);
              }
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close();
              }
            }
          }
        }
      });

      if (isClosed) {
        try {
          session?.close();
        } catch {}
        return;
      }

      safeSend({ status: "ready", voice: voiceName });

      // Prompt Bishaaro to immediately speak her exact welcome greeting
      session.sendRealtimeInput({
        text: 'The student just started Voice Chat with you. Greet them immediately with a calm, warm, clear voice saying EXACTLY: "Hello, welcome to HOGAAN Academy! I\'m so glad to talk to you. How was your day?" Do not add anything else before or after that greeting.'
      });

      clientWs.on("message", (rawData: WebSocket.RawData) => {
        if (!session || isClosed) return;
        try {
          const payload = JSON.parse(rawData.toString());
          if (payload.audio) {
            session.sendRealtimeInput({
              audio: {
                data: payload.audio,
                mimeType: "audio/pcm;rate=16000"
              }
            });
          } else if (payload.text) {
            session.sendRealtimeInput({ text: String(payload.text) });
          } else if (payload.audioStreamEnd) {
            session.sendRealtimeInput({ audioStreamEnd: true });
          }
        } catch (err) {
          console.error("[Bishaaro Voice] Invalid client message:", err);
        }
      });
    } catch (err: any) {
      console.error("[Bishaaro Voice] Connection failed:", err);
      safeSend({ error: "Could not start voice chat with Bishaaro: " + (err?.message || "Connection failed.") });
      cleanup();
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.close();
      }
    }
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
