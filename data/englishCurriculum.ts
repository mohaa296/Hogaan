export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VocabItem {
  word: string;
  pos: string;
  meaning: string;
  example: string;
}

export interface DialogueLine {
  speaker: string;
  english: string;
}

export interface LessonExample {
  label: string;
  english: string;
}

export interface LessonItem {
  title: string;
  duration: string;
  level: string;
  summary: string;
  explanation: string;
  examples: LessonExample[];
  vocabulary?: VocabItem[];
  dialogue?: DialogueLine[];
  readingPassage?: string;
  listeningTranscript?: string;
  writingPrompt?: string;
  modelAnswer?: string;
  pronunciationTip?: string;
  quiz: QuizQuestion[];
  materials: { name: string; size: string }[];
}

export interface CourseArticle {
  title: string;
  subtitle: string;
  intro: string;
  aboutTitle: string;
  aboutBody: string;
  syllabusTitle: string;
  modules: { t: string; d: string }[];
  outcomesTitle: string;
  outcomes: string[];
  quickFacts: {
    duration: string;
    level: string;
    hours: string;
    languageName: string;
  };
}

export const ENGLISH_LEVELS = [
  'Beginner (A1)',
  'Elementary (A2)',
  'Intermediate (B1)',
  'Upper Intermediate (B2)',
  'Advanced (C1)',
  'Proficiency (C2)'
] as const;

export const ENGLISH_CATEGORIES = [
  { id: 'c-english-grammar', icon: 'fa-spell-check', title: 'English Grammar', count: 5 },
  { id: 'c-english-vocabulary', icon: 'fa-book', title: 'English Vocabulary', count: 4 },
  { id: 'c-speaking', icon: 'fa-microphone', title: 'Speaking', count: 4 },
  { id: 'c-listening', icon: 'fa-headphones', title: 'Listening', count: 4 },
  { id: 'c-reading', icon: 'fa-book-open', title: 'Reading', count: 4 },
  { id: 'c-writing', icon: 'fa-pen-nib', title: 'Writing', count: 4 },
  { id: 'c-pronunciation', icon: 'fa-volume-up', title: 'Pronunciation', count: 4 },
  { id: 'c-english-conversation', icon: 'fa-comments', title: 'English Conversation', count: 4 },
  { id: 'c-english-tenses', icon: 'fa-clock', title: 'English Tenses', count: 4 },
  { id: 'c-phrasal-verbs', icon: 'fa-random', title: 'English Phrasal Verbs', count: 3 },
  { id: 'c-english-idioms', icon: 'fa-quote-right', title: 'English Idioms', count: 3 },
  { id: 'c-english-exercises', icon: 'fa-tasks', title: 'English Exercises', count: 4 }
] as const;

export const INITIAL_ENGLISH_QA: Record<string, { id: string; user: string; text: string; time: string; answer?: string }[]> = {
  'c-english-grammar': [
    {
      id: 'q-gram-1',
      user: 'Mohamed Ali',
      text: 'When do we use "a", "an", and "the"?',
      time: '2 days ago',
      answer: 'Use "a" before consonant sounds (a book), "an" before vowel sounds (an apple, an hour), and "the" when talking about something specific or already mentioned (the teacher).'
    }
  ],
  'c-english-tenses': [
    {
      id: 'q-tense-1',
      user: 'Fartun Ahmed',
      text: 'What is the difference between Past Simple and Present Perfect?',
      time: 'Just now',
      answer: 'Past Simple talks about a finished action at a specific past time ("I visited Hargeisa last year"). Present Perfect connects the past to now with no finished time ("I have visited Hargeisa twice").'
    }
  ],
  'c-english-conversation': [
    {
      id: 'q-conv-1',
      user: 'Abdiqani Hassan',
      text: 'How do I practice speaking English every day if I study alone?',
      time: 'Yesterday',
      answer: 'Read dialogues aloud, record 60-second voice notes about your day, shadow short listening transcripts, and practice sentences in our Student Chat group!'
    }
  ]
};

export function getEnglishCourseArticle(courseId: string, courseTitle: string, desc: string, _language?: string): CourseArticle {
  const articles: Record<string, CourseArticle> = {
    'c-english-grammar': {
      title: 'English Grammar Mastery (A1)',
      subtitle: 'Master sentence structure, parts of speech, voice, reported speech, modals, and prepositions',
      intro: 'Clear, structured grammar gives you the confidence to speak and write accurate English in school, travel, and work.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'This comprehensive grammar course starts with core parts of speech and articles, then builds step by step into Active and Passive Voice, Direct and Indirect (Reported) Speech, Modal Verbs, and Prepositions of time and place. Every lesson includes clear formulas, practical examples, and interactive quizzes.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Parts of Speech & Sentence Structure', d: 'Nouns, pronouns, verbs, adjectives, adverbs, and S + V + O word order' },
        { t: '2. Active & Passive Voice', d: 'Converting active sentences into passive across key tenses' },
        { t: '3. Direct & Indirect (Reported) Speech', d: 'Quotation rules, tense backshifting, and pronoun/time changes' },
        { t: '4. Modal Verbs', d: 'Expressing ability, permission, advice, obligation, and possibility' },
        { t: '5. Prepositions of Time, Place & Movement', d: 'Practical mastery of in/on/at and common verb-preposition pairs' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Build grammatically accurate sentences in speech and writing',
        'Confidently transform Active/Passive and Direct/Indirect speech',
        'Master modal verbs and tricky English prepositions',
        'Immediate self-checks with graded explanations'
      ],
      quickFacts: {
        duration: '8 Weeks',
        level: 'Beginner (A1)',
        hours: '60 Hours',
        languageName: 'English'
      }
    },
    'c-english-vocabulary': {
      title: 'Essential English Vocabulary (A1)',
      subtitle: 'Build everyday, academic, and workplace vocabulary with clear definitions and usage',
      intro: 'A rich vocabulary lets you express your exact ideas quickly in conversations, reading, and writing.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Learn high-frequency English words grouped by real-life themes—daily routines, family, travel, education, health, and the workplace. Every word comes with its part of speech, clear definition, synonyms/antonyms, and natural sentence examples.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Daily Life & Home Vocabulary', d: 'Essential nouns and verbs for everyday home routines' },
        { t: '2. School, Learning & Office Words', d: 'Academic and professional words with clear meanings' },
        { t: '3. Travel, Food & Health Vocabulary', d: 'Practical terms for airports, restaurants, and clinics' },
        { t: '4. Synonyms, Antonyms & Collocations', d: 'Expanding expression through word pairs and natural combinations' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Master high-frequency English words with clear definitions',
        'Use new vocabulary naturally in complete sentences',
        'Avoid repetition with smart synonyms and antonyms',
        'Retain words faster through context and quizzes'
      ],
      quickFacts: {
        duration: '6 Weeks',
        level: 'Beginner (A1)',
        hours: '45 Hours',
        languageName: 'English'
      }
    },
    'c-english-tenses': {
      title: 'All 12 English Tenses (A2)',
      subtitle: 'Master all 12 Present, Past, and Future tenses with clear formulas and timelines',
      intro: 'Mastering all 12 English tenses lets you describe habits, events in progress, completed experiences, and future plans accurately.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Stop guessing verb endings! This course organizes all 12 English tenses into four Present, four Past, and four Future forms. Learn exact positive, negative, and question formulas, signal words (already, since, while, by tomorrow), and common learner mistakes.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. The 4 Present Tenses', d: 'Present Simple, Continuous, Perfect, and Perfect Continuous' },
        { t: '2. The 4 Past Tenses', d: 'Past Simple, Continuous, Perfect, and Perfect Continuous' },
        { t: '3. The 4 Future Tenses', d: 'Future Simple (will/going to), Continuous, Perfect, and Perfect Continuous' },
        { t: '4. Comparing Tricky Tenses', d: 'Past Simple vs. Present Perfect, and Will vs. Going to' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Know the formula and use of all 12 English tenses',
        'Form accurate positive, negative, and question sentences',
        'Spot signal words quickly in exams and conversations',
        'Eliminate common verb-tense errors'
      ],
      quickFacts: {
        duration: '6 Weeks',
        level: 'Elementary (A2)',
        hours: '50 Hours',
        languageName: 'English'
      }
    },
    'c-pronunciation': {
      title: 'English Pronunciation Training (A2)',
      subtitle: 'Speak clearly with accurate vowel sounds, consonant pairs, word stress, and intonation',
      intro: 'Clear pronunciation builds immediate trust and ensures listeners understand you the first time.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Focus on the exact sounds that make English speech crisp and natural: minimal pairs (ship/sheep, pat/bat, fan/van), voiced and unvoiced TH sounds, silent letters, syllable stress, and rising vs. falling intonation for questions and statements.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Vowel Sounds & Minimal Pairs', d: 'Long vs. short vowels (i:/ɪ, u:/ʊ, æ/e)' },
        { t: '2. Tricky Consonants (P/B, F/V, TH)', d: 'Clear mouth placement and repetition drills' },
        { t: '3. Silent Letters & -ed Endings', d: 'Pronouncing /t/, /d/, /ɪd/ and silent K, W, B, GH' },
        { t: '4. Word Stress & Sentence Intonation', d: 'Natural rhythm, weak forms, and polite tone' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Clear, confident, internationally understood pronunciation',
        'Master confusing sound pairs like P/B and F/V',
        'Avoid pronouncing silent English letters',
        'Natural rhythm and polite sentence intonation'
      ],
      quickFacts: {
        duration: '5 Weeks',
        level: 'Elementary (A2)',
        hours: '35 Hours',
        languageName: 'English'
      }
    },
    'c-english-conversation': {
      title: 'Practical English Conversation (B1)',
      subtitle: 'Real-life dialogues for daily communication, travel, clinics, and job interviews',
      intro: 'Bridge the gap between textbook grammar and natural, everyday English conversations.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Practice natural two-person dialogues covering greetings and small talk, shopping and bargaining, airport and hotel check-ins, doctor visits, phone etiquette, and job interviews. Every dialogue includes practical phrasing and key useful expressions.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Greetings, Introductions & Small Talk', d: 'Polite openings, asking about work/family, and closing naturally' },
        { t: '2. Shopping, Restaurants & Daily Errands', d: 'Asking prices, ordering food, and making polite requests' },
        { t: '3. Travel, Directions & Healthcare', d: 'Asking for directions, hotel check-in, and describing symptoms' },
        { t: '4. Phone Calls & Job Interviews', d: 'Answering formally and introducing strengths in interviews' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Start and sustain everyday English conversations confidently',
        'Ready-to-use phrases for travel, shopping, and clinics',
        'Stronger answers for English job interviews',
        'Fast comprehension of natural spoken exchanges'
      ],
      quickFacts: {
        duration: '6 Weeks',
        level: 'Intermediate (B1)',
        hours: '48 Hours',
        languageName: 'English'
      }
    },
    'c-speaking': {
      title: 'Confident English Speaking (B1)',
      subtitle: 'Build fluency, storytelling skills, opinions, and presentation confidence',
      intro: 'Move from translating in your head to speaking English smoothly and spontaneously.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Develop real fluency with structured speaking frameworks: the 60-second talk method, storytelling connectors, giving clear opinions, politely agreeing and disagreeing, and delivering short confident presentations.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Fluency & Thinking in English', d: 'Linking words and avoiding long pauses while speaking' },
        { t: '2. Storytelling & Describing Experiences', d: 'Talking about past trips, achievements, and memories' },
        { t: '3. Expressing Opinions & Polite Debate', d: 'Agreeing, disagreeing, and defending a viewpoint politely' },
        { t: '4. Short Presentations & Public Speaking', d: 'Structuring an opening, key points, and strong closing' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Overcome hesitation and fear of making mistakes',
        'Organize spoken ideas clearly using natural connectors',
        'Express agreement and disagreement professionally',
        'Deliver engaging short presentations in English'
      ],
      quickFacts: {
        duration: '6 Weeks',
        level: 'Intermediate (B1)',
        hours: '42 Hours',
        languageName: 'English'
      }
    },
    'c-listening': {
      title: 'Active English Listening (B1)',
      subtitle: 'Train your ear for natural speed, connected speech, and main ideas',
      intro: 'Strong listening skills unlock better pronunciation, richer vocabulary, and faster speaking.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Practice active listening with realistic audio transcripts from campus conversations, radio news summaries, travel announcements, and interviews. Learn connected speech reductions and answer comprehension checks to verify understanding.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Listening for Main Ideas (Gist)', d: 'Focusing on key nouns and verbs without catching every word' },
        { t: '2. Listening for Specific Details', d: 'Catching numbers, times, dates, names, and locations' },
        { t: '3. Connected Speech & Contractions', d: 'Understanding linking, weak forms, and fast natural speech' },
        { t: '4. News Clips & Interviews', d: 'Summarizing short talks and answering comprehension quizzes' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Catch both main ideas and crucial details reliably',
        'Understand natural contractions and fast connected speech',
        'Recognize spoken words immediately by sound',
        'Respond accurately during real-time conversations'
      ],
      quickFacts: {
        duration: '5 Weeks',
        level: 'Intermediate (B1)',
        hours: '40 Hours',
        languageName: 'English'
      }
    },
    'c-reading': {
      title: 'English Reading Comprehension (B2)',
      subtitle: 'Develop skimming, scanning, inference, and vocabulary-in-context skills',
      intro: 'Read English articles, stories, and academic texts faster with deeper comprehension.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Strengthen reading accuracy with graded comprehension passages covering education, culture, environment, and personal growth. Learn skimming, scanning, identifying topic sentences, making inferences, and deducing unfamiliar word meanings from context.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Skimming for Main Ideas', d: 'Reading titles, headings, and first sentences efficiently' },
        { t: '2. Scanning for Facts & Figures', d: 'Finding names, dates, and exact answers quickly' },
        { t: '3. Vocabulary in Context', d: 'Guessing unfamiliar word meanings using surrounding clues' },
        { t: '4. Inference & Author Purpose', d: 'Reading between the lines to understand tone and intent' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Read longer English passages with confidence and speed',
        'Deduce word meanings smoothly from context clues',
        'Pinpoint main arguments and supporting evidence',
        'Higher accuracy on comprehension exams'
      ],
      quickFacts: {
        duration: '6 Weeks',
        level: 'Upper Intermediate (B2)',
        hours: '45 Hours',
        languageName: 'English'
      }
    },
    'c-writing': {
      title: 'Academic & Practical English Writing (B2)',
      subtitle: 'Write clear paragraphs, formal emails, persuasive essays, and professional CVs',
      intro: 'Great writing opens doors to scholarships, remote work, and global academic success.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Step-by-step practice in crafting clear, structured English texts: paragraph architecture, formal vs. informal email tone, opinion essays with strong transitions, CV/cover letter basics, and punctuation proofreading.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Strong Paragraph Structure', d: 'Topic sentences, supporting evidence, and concluding lines' },
        { t: '2. Formal Emails & Letters', d: 'Subject lines, polite openings, clear requests, and sign-offs' },
        { t: '3. Opinion & Persuasive Essays', d: 'Planning an introduction, body paragraphs, and conclusion' },
        { t: '4. Punctuation, Editing & CVs', d: 'Commas, semicolons, proofreading checklists, and clean CV wording' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Write cohesive, well-organized English paragraphs',
        'Compose polite, effective formal emails and letters',
        'Structure compelling academic and opinion essays',
        'Proofread accurately for grammar and punctuation'
      ],
      quickFacts: {
        duration: '7 Weeks',
        level: 'Upper Intermediate (B2)',
        hours: '55 Hours',
        languageName: 'English'
      }
    },
    'c-phrasal-verbs': {
      title: 'Mastering English Phrasal Verbs (C1)',
      subtitle: 'Understand and use high-frequency phrasal verbs naturally in speech and writing',
      intro: 'Native speakers use phrasal verbs constantly—learning them unlocks real-world fluency.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Master high-frequency verb + particle combinations grouped by core verbs (GET, TAKE, PUT, LOOK, GIVE, TURN). Understand separable vs. inseparable patterns, multiple meanings, and formal one-word equivalents.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Core Daily Phrasal Verbs (GET & TAKE)', d: 'Wake up, get along, get over, take off, take over' },
        { t: '2. Work & Study Phrasal Verbs (PUT & LOOK)', d: 'Put off, put up with, look into, look forward to' },
        { t: '3. Separable vs. Inseparable Rules', d: 'Correct pronoun placement ("turn it on" vs. "turn on it")' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Recognize and use essential phrasal verbs naturally',
        'Apply separable vs. inseparable word order correctly',
        'Switch smoothly between informal and formal equivalents',
        'Sound more natural in speech and writing'
      ],
      quickFacts: {
        duration: '4 Weeks',
        level: 'Advanced (C1)',
        hours: '30 Hours',
        languageName: 'English'
      }
    },
    'c-english-idioms': {
      title: 'English Idioms & Expressions (C1)',
      subtitle: 'Decode everyday and workplace idioms with real figurative meanings and usage',
      intro: 'Idioms carry cultural nuance that literal translation alone can never explain.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Explore widely used English idioms across daily conversation, school, time, money, and business. Each lesson contrasts the literal words with the true figurative meaning, backed by practical dialogue examples.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Everyday Life & Study Idioms', d: 'Piece of cake, hit the books, under the weather' },
        { t: '2. Time, Money & Effort Expressions', d: 'Once in a blue moon, call it a day, cost an arm and a leg' },
        { t: '3. Workplace & Communication Idioms', d: 'Get the ball rolling, on the same page, break the ice' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Interpret common figurative expressions immediately',
        'Enrich your speaking with natural idioms',
        'Know when idioms fit informal vs. professional settings',
        'Use colorful expressions accurately in context'
      ],
      quickFacts: {
        duration: '4 Weeks',
        level: 'Advanced (C1)',
        hours: '28 Hours',
        languageName: 'English'
      }
    },
    'c-english-exercises': {
      title: 'Complete English Mastery Exercises (C2)',
      subtitle: 'Interactive quizzes and proficiency drills across every English skill',
      intro: 'Put everything you have learned to the test with mixed proficiency exercises and instant explanations.',
      aboutTitle: 'Course Article & Overview',
      aboutBody: 'Designed for C2 mastery review and exam readiness, these interactive mixed drills test grammar transformations, all 12 tenses, nuanced vocabulary, reading inference, phrasal verbs, and idioms—with instant feedback and full explanations.',
      syllabusTitle: 'Curriculum & Syllabus Modules',
      modules: [
        { t: '1. Grammar, Voice & Speech Mastery Test', d: 'Active/passive, reported speech, modals, and prepositions' },
        { t: '2. All 12 Tenses Challenge', d: 'Mixed timelines, signal words, and error correction' },
        { t: '3. Vocabulary, Phrasal Verbs & Idioms Quiz', d: 'Nuanced meanings, synonyms, and figurative expressions' },
        { t: '4. Final C2 Reading & Writing Assessment', d: 'Integrated comprehension passage and model essay critique' }
      ],
      outcomesTitle: 'What You Will Achieve',
      outcomes: [
        'Verify complete proficiency across all English areas',
        'Eliminate subtle grammar and word-choice mistakes',
        'Build confidence for formal proficiency exams',
        'Instant scoring and clear explanations on every quiz'
      ],
      quickFacts: {
        duration: '4 Weeks',
        level: 'Proficiency (C2)',
        hours: '40 Hours',
        languageName: 'English'
      }
    }
  };

  if (articles[courseId]) {
    return articles[courseId];
  }

  return {
    title: courseTitle,
    subtitle: 'Mastering English language skills step by step',
    intro: desc || 'Build fluency with structured English lessons from HOGAAN.',
    aboutTitle: 'Course Article & Overview',
    aboutBody: desc || `This course, ${courseTitle}, guides you through clear English explanations, practical examples, and interactive quizzes.`,
    syllabusTitle: 'Curriculum & Syllabus Modules',
    modules: [
      { t: '1. Foundations & Key Rules', d: 'Core rules, patterns, and clear definitions' },
      { t: '2. Practical Examples & Usage', d: 'Everyday sentences, dialogues, and context' },
      { t: '3. Interactive Exercises & Quiz', d: 'Practice questions with immediate feedback' }
    ],
    outcomesTitle: 'What You Will Achieve',
    outcomes: [
      'Stronger accuracy in English grammar and vocabulary',
      'Greater confidence in speaking and writing',
      'Practical real-world sentence examples',
      'Interactive quizzes to track progress'
    ],
    quickFacts: {
      duration: '6 Weeks',
      level: 'Beginner (A1) - Proficiency (C2)',
      hours: '40+ Hours',
      languageName: 'English'
    }
  };
}

export const ENGLISH_LESSONS_MAP: Record<string, LessonItem[]> = {
  'c-english-grammar': [
    {
      title: 'Lesson 1: Parts of Speech & Sentence Structure',
      duration: '14:30',
      level: 'Beginner (A1)',
      summary: 'Learn the 8 English parts of speech and how to build clear Subject + Verb + Object sentences.',
      explanation: 'Every English sentence follows a clear order: Subject (the person or thing doing the action) + Verb (the action or state) + Object (the receiver of the action). The core parts of speech are Nouns, Pronouns, Verbs, Adjectives, Adverbs, Prepositions, Conjunctions, and Interjections.',
      examples: [
        { label: 'S + V + O', english: 'Amina reads a book every evening.' },
        { label: 'Adjective', english: 'This is a clear lesson.' },
        { label: 'Adverb', english: 'He speaks English fluently.' }
      ],
      vocabulary: [
        { word: 'Sentence', pos: 'noun', meaning: 'A complete group of words expressing a thought', example: 'Write a short sentence.' },
        { word: 'Subject', pos: 'noun', meaning: 'The person or thing performing the verb', example: 'The subject comes first.' },
        { word: 'Verb', pos: 'noun', meaning: 'A word describing an action, state, or event', example: 'Study is a useful verb.' },
        { word: 'Adjective', pos: 'noun', meaning: 'A word that describes or modifies a noun', example: 'Use an adjective to describe the noun.' }
      ],
      quiz: [
        {
          id: 'g1-q1',
          question: 'Which word is the VERB in: "The student writes a letter"?',
          options: ['student', 'writes', 'a', 'letter'],
          correctIndex: 1,
          explanation: '"Writes" is the action word (verb). "Student" is the subject and "letter" is the object.'
        },
        {
          id: 'g1-q2',
          question: 'Choose the correct word order (S + V + O):',
          options: ['Coffee drinks Yusuf.', 'Drinks Yusuf coffee.', 'Yusuf drinks coffee.', 'Yusuf coffee drinks.'],
          correctIndex: 2,
          explanation: 'Standard English affirmative statements follow Subject (Yusuf) + Verb (drinks) + Object (coffee).'
        }
      ],
      materials: [
        { name: 'Parts_of_Speech_Guide.pdf', size: '1.1 MB' },
        { name: 'Sentence_Order_Worksheet.pdf', size: '780 KB' }
      ]
    },
    {
      title: 'Lesson 2: Active and Passive Voice',
      duration: '17:15',
      level: 'Intermediate (B1)',
      summary: 'Master how to turn active sentences into passive voice (Subject + be + Past Participle V3) with clear examples.',
      explanation: 'In the Active Voice, the subject performs the action: "The teacher explains the lesson." In the Passive Voice, the focus moves to the receiver of the action: "The lesson is explained by the teacher." Formula: Object + correct form of BE (am/is/are/was/were/been) + Past Participle (V3).',
      examples: [
        { label: 'Present Passive', english: 'Active: She writes the email. -> Passive: The email is written by her.' },
        { label: 'Past Passive', english: 'Active: Ali built the house. -> Passive: The house was built by Ali.' },
        { label: 'Future Passive', english: 'Active: They will open the school. -> Passive: The school will be opened.' }
      ],
      quiz: [
        {
          id: 'g2-q1',
          question: 'Convert to Passive Voice: "The chef cooked dinner."',
          options: ['Dinner is cooked by the chef.', 'Dinner was cooked by the chef.', 'Dinner cooked the chef.', 'Dinner was cooking by the chef.'],
          correctIndex: 1,
          explanation: '"Cooked" is Past Simple, so the passive uses "was + V3" -> "Dinner was cooked by the chef."'
        },
        {
          id: 'g2-q2',
          question: 'Which sentence is in the Passive Voice?',
          options: ['Students read the article.', 'The article was read by students.', 'Students will read the article.', 'Students are reading the article.'],
          correctIndex: 1,
          explanation: '"Was read" follows BE + Past Participle (V3), making it Passive Voice.'
        }
      ],
      materials: [
        { name: 'Active_Passive_Chart.pdf', size: '1.3 MB' }
      ]
    },
    {
      title: 'Lesson 3: Direct and Indirect (Reported) Speech',
      duration: '16:40',
      level: 'Intermediate (B1)',
      summary: 'Learn how to report what someone else said by changing pronouns, tenses (backshifting), and time expressions.',
      explanation: 'Direct Speech uses exact words inside quotation marks: She said, "I am tired." Indirect (Reported) Speech removes quotation marks and usually shifts the verb one step into the past: She said (that) she was tired. Time words also change: today -> that day, tomorrow -> the next day, yesterday -> the day before, here -> there.',
      examples: [
        { label: 'Present -> Past', english: 'Direct: "I like English." -> Reported: He said that he liked English.' },
        { label: 'Will -> Would', english: 'Direct: "I will call you tomorrow." -> Reported: She said she would call me the next day.' },
        { label: 'Can -> Could', english: 'Direct: "We can finish today." -> Reported: They said they could finish that day.' }
      ],
      quiz: [
        {
          id: 'g3-q1',
          question: 'Report this sentence: He said, "I am studying."',
          options: ['He said that he is studying.', 'He said that he was studying.', 'He said that I was studying.', 'He said he studied.'],
          correctIndex: 1,
          explanation: '"I" changes to "he", and Present Continuous ("am studying") backshifts to Past Continuous ("was studying").'
        },
        {
          id: 'g3-q2',
          question: 'In reported speech, "tomorrow" usually becomes:',
          options: ['yesterday', 'today', 'the next day', 'now'],
          correctIndex: 2,
          explanation: 'Future time markers shift forward in context: "tomorrow" becomes "the next day" or "the following day".'
        }
      ],
      materials: [
        { name: 'Reported_Speech_Rules.pdf', size: '950 KB' }
      ]
    },
    {
      title: 'Lesson 4: Modal Verbs (can, could, must, should, might)',
      duration: '15:10',
      level: 'Elementary (A2)',
      summary: 'Use modal verbs accurately for ability, polite requests, advice, obligation, and possibility.',
      explanation: 'Modal verbs come directly before the base verb (no "to" and no "-s" for he/she/it). Use CAN for present ability/permission, COULD for polite requests or past ability, SHOULD for advice, MUST / HAVE TO for strong obligation, and MAY / MIGHT for possibility.',
      examples: [
        { label: 'Ability (can)', english: 'She can speak three languages.' },
        { label: 'Advice (should)', english: 'You should practice English every day.' },
        { label: 'Obligation (must)', english: 'Students must arrive on time.' },
        { label: 'Possibility (might)', english: 'It might rain this afternoon.' }
      ],
      quiz: [
        {
          id: 'g4-q1',
          question: 'Which sentence is grammatically correct?',
          options: ['She cans speak English.', 'She can speaks English.', 'She can speak English.', 'She can to speak English.'],
          correctIndex: 2,
          explanation: 'Modal verbs never take -s and are followed directly by the base verb without "to".'
        },
        {
          id: 'g4-q2',
          question: 'Choose the best modal for giving advice: "You ___ rest if you are sick."',
          options: ['should', 'mustn’t', 'might not', 'can’t'],
          correctIndex: 0,
          explanation: '"Should" is the standard modal verb for giving helpful advice.'
        }
      ],
      materials: [
        { name: 'Modal_Verbs_CheatSheet.pdf', size: '840 KB' }
      ]
    },
    {
      title: 'Lesson 5: Prepositions of Time, Place & Movement',
      duration: '13:55',
      level: 'Beginner (A1)',
      summary: 'Stop confusing IN, ON, and AT! Master prepositions of time, location, and movement with simple memory rules.',
      explanation: 'Time pyramid: AT for exact clock times/moments (at 8:00 AM, at night, at noon). ON for days and dates (on Monday, on May 10th). IN for months, years, seasons, and long periods (in June, in 2026, in the morning). Place pyramid: AT for exact points (at the door, at school), ON for surfaces (on the table, on the wall), IN for enclosed spaces/cities/countries (in the room, in Jigjiga, in Ethiopia).',
      examples: [
        { label: 'Time', english: 'Our class starts at 9:00 AM on Monday in January.' },
        { label: 'Place', english: 'The notebook is on the desk inside the classroom.' },
        { label: 'Movement', english: 'Walk across the street and go into the library.' }
      ],
      quiz: [
        {
          id: 'g5-q1',
          question: 'Complete the sentence: "The exam is ___ Friday ___ 10:00 AM."',
          options: ['in / on', 'on / at', 'at / in', 'on / in'],
          correctIndex: 1,
          explanation: 'Use "on" for days of the week (Friday) and "at" for exact times (10:00 AM).'
        },
        {
          id: 'g5-q2',
          question: 'Which preposition completes: "She lives ___ Jigjiga."?',
          options: ['at', 'on', 'in', 'to'],
          correctIndex: 2,
          explanation: 'Use "in" with cities and countries.'
        }
      ],
      materials: [
        { name: 'Prepositions_IN_ON_AT_Pyramid.pdf', size: '690 KB' }
      ]
    }
  ],

  'c-english-vocabulary': [
    {
      title: 'Lesson 1: Everyday Life & Family Vocabulary',
      duration: '12:20',
      level: 'Beginner (A1)',
      summary: 'Learn essential daily life and family English words with clear definitions and example sentences.',
      explanation: 'Learning vocabulary inside real sentences helps your brain remember words 3x faster than memorizing isolated lists. Practice saying each word aloud together with its definition and example sentence.',
      examples: [
        { label: 'Daily Routine', english: 'I wake up early and prepare breakfast.' },
        { label: 'Family', english: 'My relatives are visiting us this weekend.' }
      ],
      vocabulary: [
        { word: 'Breakfast', pos: 'noun', meaning: 'The first meal eaten in the morning', example: 'Breakfast is ready at seven.' },
        { word: 'Relative', pos: 'noun', meaning: 'A member of your family', example: 'Every relative came to the wedding.' },
        { word: 'Neighbor', pos: 'noun', meaning: 'A person who lives near your home', example: 'Our neighbor is very friendly.' },
        { word: 'Appointment', pos: 'noun', meaning: 'A scheduled meeting at a specific time', example: 'I have a doctor’s appointment.' },
        { word: 'Schedule', pos: 'noun', meaning: 'A plan listing times for events or tasks', example: 'Check your study schedule today.' },
        { word: 'Borrow', pos: 'verb', meaning: 'To take and use something temporarily', example: 'May I borrow your dictionary?' }
      ],
      quiz: [
        {
          id: 'v1-q1',
          question: 'What does "Appointment" mean?',
          options: ['A person living next door', 'A scheduled meeting with someone', 'The morning meal', 'A school notebook'],
          correctIndex: 1,
          explanation: '"Appointment" means a scheduled meeting with someone such as a doctor or teacher.'
        },
        {
          id: 'v1-q2',
          question: 'Choose the right word: "Can I ___ your pen for a minute?"',
          options: ['schedule', 'borrow', 'neighbor', 'breakfast'],
          correctIndex: 1,
          explanation: 'To "borrow" means to take and use something temporarily with permission.'
        }
      ],
      materials: [{ name: 'Daily_Vocabulary_List.pdf', size: '920 KB' }]
    },
    {
      title: 'Lesson 2: Academic & Workplace Vocabulary',
      duration: '14:15',
      level: 'Intermediate (B1)',
      summary: 'Expand your vocabulary for classrooms, exams, teamwork, and professional environments.',
      explanation: 'Academic and workplace English relies on clear verbs and nouns that describe goals, deadlines, and cooperation.',
      examples: [
        { label: 'Education', english: 'Please submit your assignment before the deadline.' },
        { label: 'Work', english: 'Good communication improves teamwork.' }
      ],
      vocabulary: [
        { word: 'Assignment', pos: 'noun', meaning: 'A task or piece of work given to students or staff', example: 'This assignment takes one hour.' },
        { word: 'Deadline', pos: 'noun', meaning: 'The final time or date to complete something', example: 'The deadline is Friday.' },
        { word: 'Improve', pos: 'verb', meaning: 'To make or become better', example: 'Reading helps improve your writing.' },
        { word: 'Colleague', pos: 'noun', meaning: 'A person you work with', example: 'My colleague shared the notes.' },
        { word: 'Achieve', pos: 'verb', meaning: 'To succeed in reaching a goal', example: 'You can achieve fluency with practice.' }
      ],
      quiz: [
        {
          id: 'v2-q1',
          question: 'What does "Deadline" mean?',
          options: ['A new teacher', 'The final time to finish work', 'A classroom break', 'A book title'],
          correctIndex: 1,
          explanation: 'A "deadline" is the latest date or time by which something must be completed.'
        }
      ],
      materials: [{ name: 'Academic_Work_Vocab.pdf', size: '860 KB' }]
    },
    {
      title: 'Lesson 3: Travel, Health & Food Words',
      duration: '13:05',
      level: 'Elementary (A2)',
      summary: 'Practical words for airports, directions, ordering food, and explaining symptoms to a doctor.',
      explanation: 'Knowing key travel and health vocabulary gives you independence anywhere English is spoken.',
      examples: [
        { label: 'Travel', english: 'Where is the boarding gate for Flight 204?' },
        { label: 'Health', english: 'I have a sore throat and a mild fever.' }
      ],
      vocabulary: [
        { word: 'Luggage', pos: 'noun', meaning: 'Suitcases and bags carried while traveling', example: 'Keep your luggage close to you.' },
        { word: 'Receipt', pos: 'noun', meaning: 'A written record proving payment', example: 'Could I have the receipt, please?' },
        { word: 'Prescription', pos: 'noun', meaning: 'A doctor’s written instruction for medicine', example: 'The doctor wrote a prescription.' },
        { word: 'Delicious', pos: 'adjective', meaning: 'Having a very pleasant taste', example: 'This meal tastes delicious.' }
      ],
      quiz: [
        {
          id: 'v3-q1',
          question: 'After paying in a shop, you can ask for a:',
          options: ['Fever', 'Receipt', 'Luggage', 'Prescription'],
          correctIndex: 1,
          explanation: 'A "receipt" is the printed proof that you paid for an item.'
        }
      ],
      materials: [{ name: 'Travel_Health_Words.pdf', size: '740 KB' }]
    },
    {
      title: 'Lesson 4: Synonyms, Antonyms & Word Pairs',
      duration: '11:50',
      level: 'Intermediate (B1)',
      summary: 'Sound richer and avoid repeating the same words by learning powerful synonyms and antonyms.',
      explanation: 'Synonyms share similar meanings (big / huge / enormous), while antonyms have opposite meanings (early / late, polite / rude, difficult / simple).',
      examples: [
        { label: 'Synonyms', english: 'Happy -> Glad / Joyful / Delighted' },
        { label: 'Antonyms', english: 'Brave <-> Cowardly' }
      ],
      vocabulary: [
        { word: 'Huge', pos: 'adjective', meaning: 'Extremely large in size', example: 'That library is huge.' },
        { word: 'Polite', pos: 'adjective', meaning: 'Showing good manners and respect', example: 'Always be polite to elders.' },
        { word: 'Scarce', pos: 'adjective', meaning: 'Rare or in very short supply', example: 'Clean water was scarce.' },
        { word: 'Abundant', pos: 'adjective', meaning: 'Existing in large quantities; plentiful', example: 'Opportunities are abundant here.' }
      ],
      quiz: [
        {
          id: 'v4-q1',
          question: 'Which word is an ANTONYM (opposite) of "Abundant"?',
          options: ['Huge', 'Plentiful', 'Scarce', 'Polite'],
          correctIndex: 2,
          explanation: '"Abundant" means plentiful; its opposite is "Scarce" (rare or limited).'
        }
      ],
      materials: [{ name: 'Synonyms_Antonyms_Pack.pdf', size: '1.0 MB' }]
    }
  ],

  'c-english-tenses': [
    {
      title: 'Lesson 1: All 4 Present Tenses',
      duration: '18:00',
      level: 'Elementary (A2)',
      summary: 'Master Present Simple, Present Continuous, Present Perfect, and Present Perfect Continuous with clear formulas.',
      explanation: '1) Present Simple (S + V1/s): habits & facts. 2) Present Continuous (S + am/is/are + V-ing): happening right now. 3) Present Perfect (S + have/has + V3): past action connected to now. 4) Present Perfect Continuous (S + have/has + been + V-ing): started in past and still continuing.',
      examples: [
        { label: 'Present Simple', english: 'She studies English every morning.' },
        { label: 'Present Continuous', english: 'She is studying English right now.' },
        { label: 'Present Perfect', english: 'She has studied English for two years.' },
        { label: 'Present Perfect Continuous', english: 'She has been studying since 8:00 AM.' }
      ],
      quiz: [
        {
          id: 't1-q1',
          question: 'Choose the right tense: "Look! The students ___ in the hall right now."',
          options: ['practice', 'are practicing', 'have practiced', 'practiced'],
          correctIndex: 1,
          explanation: '"Look!" and "right now" signal Present Continuous (are + V-ing).'
        },
        {
          id: 't1-q2',
          question: 'Which sentence is Present Perfect?',
          options: ['I live here.', 'I am living here.', 'I have lived here since 2022.', 'I lived here in 2022.'],
          correctIndex: 2,
          explanation: 'Present Perfect uses "have/has + V3" (have lived) with "since/for".'
        }
      ],
      materials: [{ name: 'Four_Present_Tenses_Chart.pdf', size: '1.2 MB' }]
    },
    {
      title: 'Lesson 2: All 4 Past Tenses',
      duration: '17:45',
      level: 'Elementary (A2)',
      summary: 'Learn Past Simple, Past Continuous, Past Perfect, and Past Perfect Continuous clearly.',
      explanation: '1) Past Simple (S + V2): completed past action. 2) Past Continuous (S + was/were + V-ing): ongoing action at a past moment. 3) Past Perfect (S + had + V3): an earlier action before another past action. 4) Past Perfect Continuous (S + had + been + V-ing): duration before another past event.',
      examples: [
        { label: 'Past Simple', english: 'I finished my homework yesterday.' },
        { label: 'Past Continuous', english: 'I was reading when the phone rang.' },
        { label: 'Past Perfect', english: 'The bus had left before we arrived.' },
        { label: 'Past Perfect Continuous', english: 'They had been waiting for an hour when the teacher came.' }
      ],
      quiz: [
        {
          id: 't2-q1',
          question: 'Which action happened FIRST? "When I got home, my sister had cooked dinner."',
          options: ['I got home', 'My sister cooked dinner', 'Both happened at the same time', 'Neither happened'],
          correctIndex: 1,
          explanation: 'Past Perfect ("had cooked") always marks the earlier past event.'
        }
      ],
      materials: [{ name: 'Four_Past_Tenses_Guide.pdf', size: '1.1 MB' }]
    },
    {
      title: 'Lesson 3: All 4 Future Tenses',
      duration: '16:10',
      level: 'Elementary (A2)',
      summary: 'Master Future Simple (will & going to), Future Continuous, Future Perfect, and Future Perfect Continuous.',
      explanation: '1) Future Simple: "will + V1" for quick decisions/promises; "be going to + V1" for plans. 2) Future Continuous (will be + V-ing): ongoing in the future. 3) Future Perfect (will have + V3): finished before a future deadline. 4) Future Perfect Continuous (will have been + V-ing): duration up to a future point.',
      examples: [
        { label: 'Future Simple', english: 'I will help you with your essay.' },
        { label: 'Future Continuous', english: 'At 10 AM tomorrow, I will be sitting in class.' },
        { label: 'Future Perfect', english: 'By December, we will have completed Level B1.' },
        { label: 'Future Perfect Continuous', english: 'Next month, she will have been teaching for ten years.' }
      ],
      quiz: [
        {
          id: 't3-q1',
          question: 'Complete: "By 2028, Hassan ___ from university."',
          options: ['graduates', 'will have graduated', 'is graduating', 'graduated'],
          correctIndex: 1,
          explanation: '"By + future time" calls for Future Perfect ("will have + V3").'
        }
      ],
      materials: [{ name: 'Four_Future_Tenses_Sheet.pdf', size: '980 KB' }]
    },
    {
      title: 'Lesson 4: Comparing Tricky Tenses (Mixed Review)',
      duration: '14:30',
      level: 'Intermediate (B1)',
      summary: 'Solve the most common tense confusions: Past Simple vs. Present Perfect and Will vs. Going to.',
      explanation: 'Use Past Simple when you state WHEN it happened ("last week", "in 2020"). Use Present Perfect when the exact time is NOT finished or NOT stated ("ever", "already", "since 2020"). Use "going to" for prior plans, and "will" for spontaneous decisions made right now.',
      examples: [
        { label: 'Time Specified', english: 'I visited Addis Ababa in 2023.' },
        { label: 'Life Experience', english: 'I have visited Addis Ababa twice.' }
      ],
      quiz: [
        {
          id: 't4-q1',
          question: 'Pick the correct sentence:',
          options: ['I have seen him yesterday.', 'I saw him yesterday.', 'I seen him yesterday.', 'I have saw him yesterday.'],
          correctIndex: 1,
          explanation: '"Yesterday" is a finished past time, so always use Past Simple ("saw").'
        }
      ],
      materials: [{ name: 'All_12_Tenses_Master_Poster.pdf', size: '2.0 MB' }]
    }
  ],

  'c-pronunciation': [
    {
      title: 'Lesson 1: Short vs. Long Vowel Sounds',
      duration: '11:30',
      level: 'Elementary (A2)',
      summary: 'Distinguish ship/sheep, full/fool, and sit/seat so listeners always hear the exact word you mean.',
      explanation: 'English has short and long vowel sounds that completely change a word’s meaning. Hold long vowels (/iː/, /uː/, /ɑː/) noticeably longer and keep short vowels (/ɪ/, /ʊ/) crisp and relaxed.',
      pronunciationTip: 'Minimal pairs to read aloud 5 times: ship (/ʃɪp/) vs. sheep (/ʃiːp/), bit vs. beat, full vs. fool, live vs. leave.',
      examples: [
        { label: '/ɪ/ vs /iː/', english: 'Please sit in this seat.' },
        { label: '/ʊ/ vs /uː/', english: 'That pool is full.' }
      ],
      quiz: [
        {
          id: 'p1-q1',
          question: 'Which word has the LONG /iː/ vowel sound?',
          options: ['ship', 'sit', 'sheep', 'bit'],
          correctIndex: 2,
          explanation: '"Sheep" (/ʃiːp/) uses the long /iː/ sound, while the others use short /ɪ/.'
        }
      ],
      materials: [{ name: 'Vowel_Minimal_Pairs.pdf', size: '680 KB' }]
    },
    {
      title: 'Lesson 2: Tricky Consonants (P/B, F/V, TH)',
      duration: '13:15',
      level: 'Elementary (A2)',
      summary: 'Practice clear lip and tongue positions for P vs. B, F vs. V, and TH sounds.',
      explanation: 'For /p/, release a small puff of air (hold a piece of paper in front of your mouth—it should move!). For /v/, touch your top teeth gently to your lower lip and vibrate your throat. For TH (/θ/ in "think", /ð/ in "this"), place your tongue tip lightly between your teeth.',
      pronunciationTip: 'Practice pairs: pat/bat, park/bark, fan/van, fine/vine, think/sink, this/these.',
      examples: [
        { label: 'P vs B', english: 'Put the big blue pen in your bag.' },
        { label: 'TH', english: 'Thank you for thinking of this theory.' }
      ],
      quiz: [
        {
          id: 'p2-q1',
          question: 'How do you pronounce the "p" in "paper"?',
          options: ['With no air puff, like "b"', 'With a light puff of air between the lips', 'With teeth on the lower lip', 'Silent'],
          correctIndex: 1,
          explanation: 'English /p/ at the start of a stressed syllable is aspirated (pronounced with a puff of air).'
        }
      ],
      materials: [{ name: 'Consonant_Drills_Guide.pdf', size: '710 KB' }]
    },
    {
      title: 'Lesson 3: Silent Letters & -ED Endings',
      duration: '12:40',
      level: 'Intermediate (B1)',
      summary: 'Stop pronouncing silent letters in knife, climb, listen, and learn the 3 sounds of -ed (/t/, /d/, /ɪd/).',
      explanation: 'Many English words keep historical silent letters: silent K (know, knife, knee), silent W (write, wrong, answer), silent B (climb, thumb, doubt), silent T (listen, castle). Also, past "-ed" endings have 3 sounds: /ɪd/ after T/D (wanted, needed), /t/ after voiceless sounds (worked, washed), and /d/ after voiced sounds (played, called).',
      pronunciationTip: 'Say aloud: worked (/t/), washed (/t/), played (/d/), called (/d/), wanted (/ɪd/), needed (/ɪd/).',
      examples: [
        { label: 'Silent K & W', english: 'I know how to write the right answer.' }
      ],
      quiz: [
        {
          id: 'p3-q1',
          question: 'Which word ends with the /ɪd/ sound (an extra syllable)?',
          options: ['worked', 'played', 'wanted', 'helped'],
          correctIndex: 2,
          explanation: 'Because "want" ends in /t/, adding "-ed" adds the syllable /ɪd/ ("wan-tid").'
        }
      ],
      materials: [{ name: 'Silent_Letters_and_ED.pdf', size: '640 KB' }]
    },
    {
      title: 'Lesson 4: Word Stress & Sentence Intonation',
      duration: '11:55',
      level: 'Intermediate (B1)',
      summary: 'Use natural syllable stress and rising/falling intonation to sound clear and polite.',
      explanation: 'Stress one key syllable in multi-syllable words: TA-ble, im-POR-tant, un-der-STAND. For questions: Yes/No questions rise at the end (Are you ready? ↗), while WH-questions and statements fall at the end (Where do you live? ↘).',
      pronunciationTip: 'Compare noun vs. verb stress: PRE-sent (gift) vs. pre-SENT (to show); RE-cord (file) vs. re-CORD (to capture audio).',
      examples: [
        { label: 'Rising Tone', english: 'Could you repeat that, please? ↗' },
        { label: 'Falling Tone', english: 'I live in Jigjiga. ↘' }
      ],
      quiz: [
        {
          id: 'p4-q1',
          question: 'Which intonation is normally used for a Yes/No question like "Are you coming?"',
          options: ['Falling at the end ↘', 'Rising at the end ↗', 'Flat monotone', 'Shouting the first word'],
          correctIndex: 1,
          explanation: 'Yes/No questions typically use rising intonation at the end.'
        }
      ],
      materials: [{ name: 'Stress_Intonation_Practice.pdf', size: '720 KB' }]
    }
  ],

  'c-english-conversation': [
    {
      title: 'Lesson 1: Greetings, Introductions & Small Talk',
      duration: '12:15',
      level: 'Beginner (A1)',
      summary: 'Start friendly English conversations naturally with greetings, self-introductions, and polite follow-up questions.',
      explanation: 'Good conversations use simple open questions and polite responses. Pair every answer with a follow-up question like "How about you?" or "Where are you from?"',
      dialogue: [
        { speaker: 'Amina', english: 'Good morning! My name is Amina. Nice to meet you.' },
        { speaker: 'Yusuf', english: 'Nice to meet you too, Amina! I am Yusuf. Are you a new student here?' },
        { speaker: 'Amina', english: 'Yes, I joined the English Grammar class today. How about you?' },
        { speaker: 'Yusuf', english: 'I am in Level B1 Conversation. Welcome to HOGAAN!' }
      ],
      examples: [
        { label: 'Formal', english: 'How do you do? It is a pleasure to meet you.' }
      ],
      quiz: [
        {
          id: 'c1-q1',
          question: 'What is the most polite response to "Nice to meet you"?',
          options: ['Bye.', 'Nice to meet you too!', 'Go away.', 'Yes, I am.'],
          correctIndex: 1,
          explanation: 'Always mirror politeness with "Nice to meet you too!"'
        }
      ],
      materials: [{ name: 'Greetings_Dialogues_A1.pdf', size: '560 KB' }]
    },
    {
      title: 'Lesson 2: Shopping & Ordering Food',
      duration: '13:40',
      level: 'Elementary (A2)',
      summary: 'Ask for prices, sizes, menus, and bills politely in English shops and restaurants.',
      explanation: 'Always use "Could I have..." or "I would like..." instead of the abrupt "Give me..." when ordering or asking for help.',
      dialogue: [
        { speaker: 'Customer', english: 'Excuse me, how much is this English dictionary?' },
        { speaker: 'Seller', english: 'It is 15 dollars, and it includes clear definitions and examples.' },
        { speaker: 'Customer', english: 'That sounds great. I would like to take it, please.' },
        { speaker: 'Seller', english: 'Sure! Here is your receipt. Thank you for shopping with us.' }
      ],
      examples: [
        { label: 'Restaurant', english: 'Could we see the menu and have two glasses of water, please?' }
      ],
      quiz: [
        {
          id: 'c2-q1',
          question: 'Which request sounds MOST polite at a restaurant?',
          options: ['Give me tea.', 'I want tea now.', 'Could I have a cup of tea, please?', 'Bring tea.'],
          correctIndex: 2,
          explanation: '"Could I have ..., please?" is polite, natural, and respectful.'
        }
      ],
      materials: [{ name: 'Shopping_Restaurant_Phrases.pdf', size: '610 KB' }]
    },
    {
      title: 'Lesson 3: Travel, Directions & Doctor Visits',
      duration: '14:50',
      level: 'Intermediate (B1)',
      summary: 'Navigate airports, ask for street directions, and describe symptoms clearly at a clinic.',
      explanation: 'When asking for help, start with "Excuse me, could you tell me..." When describing pain, use "I have a + noun" (headache, fever, cough) or "My ___ hurts."',
      dialogue: [
        { speaker: 'Doctor', english: 'Good afternoon. What seems to be the problem today?' },
        { speaker: 'Patient', english: 'I have had a headache and a fever since yesterday.' },
        { speaker: 'Doctor', english: 'I will prescribe some medicine. Make sure to rest and drink plenty of water.' }
      ],
      examples: [
        { label: 'Directions', english: 'Go straight ahead and turn left at the pharmacy.' }
      ],
      quiz: [
        {
          id: 'c3-q1',
          question: 'How do you politely ask for directions?',
          options: ['Where bank?', 'Excuse me, could you tell me the way to the bank?', 'Tell me bank now.', 'You show bank.'],
          correctIndex: 1,
          explanation: 'Using "Excuse me, could you tell me..." is polite and easy to understand.'
        }
      ],
      materials: [{ name: 'Travel_Clinic_Dialogues.pdf', size: '670 KB' }]
    },
    {
      title: 'Lesson 4: Phone Calls & Job Interviews',
      duration: '15:30',
      level: 'Upper Intermediate (B2)',
      summary: 'Sound confident and professional on formal phone calls and English job interviews.',
      explanation: 'In interviews, keep answers structured (STAR method: Situation, Task, Action, Result) and highlight strengths clearly without memorizing robotic scripts.',
      dialogue: [
        { speaker: 'Interviewer', english: 'Could you tell me a little about yourself?' },
        { speaker: 'Candidate', english: 'Certainly. I am a dedicated learner with strong English communication skills, and I enjoy solving problems with a team.' }
      ],
      examples: [
        { label: 'Phone Call', english: 'Hello, this is Hodan speaking. May I ask who is calling?' }
      ],
      quiz: [
        {
          id: 'c4-q1',
          question: 'Which phrase is best for formal phone calls?',
          options: ['What do you want?', 'Speak!', 'Could you please hold for a moment?', 'Bye now.'],
          correctIndex: 2,
          explanation: '"Could you please hold for a moment?" is standard polite phone etiquette.'
        }
      ],
      materials: [{ name: 'Interview_QA_Handbook.pdf', size: '1.1 MB' }]
    }
  ],

  'c-speaking': [
    {
      title: 'Lesson 1: Thinking in English & Linking Words',
      duration: '13:10',
      level: 'Intermediate (B1)',
      summary: 'Stop translating word-for-word—use natural connectors like however, therefore, and first of all.',
      explanation: 'Connect short ideas smoothly with transition words: First of all, In addition, For example, However, Therefore, and In conclusion. This instantly makes your spoken English sound organized and fluent.',
      examples: [
        { label: 'Contrast', english: 'English grammar takes practice; however, it becomes easy over time.' },
        { label: 'Result', english: 'I read every day; therefore, my vocabulary is growing fast.' }
      ],
      quiz: [
        {
          id: 's1-q1',
          question: 'Choose the best connector to show contrast: "It was raining; ___, we went to class."',
          options: ['therefore', 'however', 'for example', 'first of all'],
          correctIndex: 1,
          explanation: '"However" introduces a contrasting idea.'
        }
      ],
      materials: [{ name: 'Speaking_Connectors_Card.pdf', size: '540 KB' }]
    },
    {
      title: 'Lesson 2: Storytelling & Past Experiences',
      duration: '14:25',
      level: 'Intermediate (B1)',
      summary: 'Tell clear, engaging stories about memorable trips, goals, and life experiences.',
      explanation: 'Structure any story in 3 parts: 1) Setting (when, where, who), 2) Main Event (what happened using Past Simple/Continuous), and 3) Reflection (how you felt or what you learned).',
      examples: [
        { label: 'Opening', english: 'One of the most memorable days of my life was my first day at HOGAAN.' }
      ],
      quiz: [
        {
          id: 's2-q1',
          question: 'Which tense is most common when telling a finished story from the past?',
          options: ['Future Simple', 'Past Simple', 'Present Simple only', 'Future Perfect'],
          correctIndex: 1,
          explanation: 'Past Simple moves the sequence of events forward when telling a story.'
        }
      ],
      materials: [{ name: 'Storytelling_Prompts_B1.pdf', size: '620 KB' }]
    },
    {
      title: 'Lesson 3: Expressing Opinions & Polite Debate',
      duration: '12:50',
      level: 'Upper Intermediate (B2)',
      summary: 'Agree, disagree, and share strong opinions respectfully in discussions.',
      explanation: 'Avoid blunt statements like "You are wrong." Instead use diplomatic phrases: "In my opinion...", "I see your point, however...", "I completely agree that...", "From my perspective...".',
      examples: [
        { label: 'Polite Disagree', english: 'I understand your point of view, but I have a slightly different opinion.' }
      ],
      quiz: [
        {
          id: 's3-q1',
          question: 'Which phrase shows POLITE disagreement?',
          options: ['That is stupid.', 'You never know anything.', 'I see your point, however I think...', 'Stop talking.'],
          correctIndex: 2,
          explanation: 'Acknowledging the other speaker before sharing your view keeps discussions respectful.'
        }
      ],
      materials: [{ name: 'Opinion_Debate_Phrases.pdf', size: '590 KB' }]
    },
    {
      title: 'Lesson 4: Short Presentations & Confidence',
      duration: '15:00',
      level: 'Upper Intermediate (B2)',
      summary: 'Plan and deliver a 2-minute English presentation with a strong hook, three points, and summary.',
      explanation: 'Signpost your presentation so listeners follow easily: "Today I am going to talk about...", "My first point is...", "Moving on to...", "To sum up, thank you for listening."',
      examples: [
        { label: 'Closing', english: 'To sum up, consistent daily practice is the secret to fluency.' }
      ],
      quiz: [
        {
          id: 's4-q1',
          question: 'Which phrase signals the CONCLUSION of a presentation?',
          options: ['First of all,', 'To sum up,', 'Let me start with,', 'On the other hand,'],
          correctIndex: 1,
          explanation: '"To sum up" introduces your final summary and conclusion.'
        }
      ],
      materials: [{ name: 'Presentation_Outline_Template.pdf', size: '680 KB' }]
    }
  ],

  'c-listening': [
    {
      title: 'Lesson 1: Listening for Main Ideas (Gist)',
      duration: '12:00',
      level: 'Elementary (A2)',
      summary: 'Catch the core meaning of a conversation without stressing over every unfamiliar word.',
      explanation: 'When listening for gist, pay attention to stressed content words (nouns, main verbs, adjectives) and speaker tone rather than pausing on every new word.',
      listeningTranscript: 'Narrator: Welcome to Morning Campus Radio! Today our English club is meeting in Room 12 at 3:00 PM instead of the library. Please bring a notebook and prepare a short two-minute story about your favorite book. Refreshments will be provided after the speaking session.',
      examples: [
        { label: 'Key Takeaway', english: 'Event: English club meeting | Place: Room 12 | Time: 3:00 PM.' }
      ],
      quiz: [
        {
          id: 'l1-q1',
          question: 'Where is the English club meeting today?',
          options: ['The library', 'Room 12', 'The cafeteria', 'Online only'],
          correctIndex: 1,
          explanation: 'The announcement states the club is meeting in Room 12 instead of the library.'
        }
      ],
      materials: [{ name: 'Listening_Transcript_01.pdf', size: '480 KB' }]
    },
    {
      title: 'Lesson 2: Listening for Specific Details',
      duration: '13:30',
      level: 'Intermediate (B1)',
      summary: 'Catch exact numbers, times, dates, names, and locations quickly.',
      explanation: 'Before listening, predict what type of information you need (a time, a price, a gate number). Listen closely to numbers like 15 (fifteen) vs. 50 (fifty).',
      listeningTranscript: 'Agent: Attention passengers! Flight 408 to Nairobi has been delayed by thirty minutes. The new departure time is 14:50 from Gate 7B. Please keep your boarding pass ready for inspection.',
      examples: [
        { label: 'Numbers Tip', english: '15 = fif-TEEN (stress second syllable) | 50 = FIF-ty (stress first syllable).' }
      ],
      quiz: [
        {
          id: 'l2-q1',
          question: 'What is the new departure gate for Flight 408?',
          options: ['Gate 4B', 'Gate 7A', 'Gate 7B', 'Gate 8B'],
          correctIndex: 2,
          explanation: 'The transcript clearly specifies Gate 7B at 14:50.'
        }
      ],
      materials: [{ name: 'Details_Listening_Sheet.pdf', size: '510 KB' }]
    },
    {
      title: 'Lesson 3: Connected Speech & Reductions',
      duration: '14:15',
      level: 'Intermediate (B1)',
      summary: 'Understand why spoken English sounds faster than written English (gonna, wanna, linked words).',
      explanation: 'In fast natural speech, speakers link ending consonants to starting vowels ("turn it off" -> tur-ni-toff) and reduce unstressed words ("going to" -> gonna, "want to" -> wanna, "cup of tea" -> cup-a tea). Understand them when listening, while keeping formal spellings in writing.',
      listeningTranscript: 'Speaker: Hey, are you gonna join the speaking workshop? I wanna practice my pronunciation before the final exam next week.',
      examples: [
        { label: 'Spoken -> Written', english: 'gonna = going to | wanna = want to | gotta = got to' }
      ],
      quiz: [
        {
          id: 'l3-q1',
          question: 'In formal writing, how should you write "gonna"?',
          options: ['gon na', 'going to', 'gone to', 'going too'],
          correctIndex: 1,
          explanation: 'Always use the full formal form "going to" in writing.'
        }
      ],
      materials: [{ name: 'Connected_Speech_Guide.pdf', size: '600 KB' }]
    },
    {
      title: 'Lesson 4: Summarizing Short Talks',
      duration: '15:10',
      level: 'Upper Intermediate (B2)',
      summary: 'Listen to a short informative talk and summarize its purpose in one clear sentence.',
      explanation: 'Good listeners combine note-taking keywords (Topic + 2 Facts + Conclusion) to retell what they heard accurately.',
      listeningTranscript: 'Speaker: Learning a second language does more than help you travel. Research shows that bilingual speakers often have stronger memory, sharper focus, and better problem-solving skills. Even fifteen minutes of active practice each day builds measurable progress over six months.',
      examples: [
        { label: 'Summary', english: 'Daily language practice strengthens memory, focus, and communication skills.' }
      ],
      quiz: [
        {
          id: 'l4-q1',
          question: 'According to the talk, how much daily practice builds measurable progress?',
          options: ['5 minutes a week', '15 minutes a day', '6 hours a day', 'Once a month'],
          correctIndex: 1,
          explanation: 'The speaker highlights that even 15 minutes of active daily practice produces real progress.'
        }
      ],
      materials: [{ name: 'Note_Taking_Template.pdf', size: '520 KB' }]
    }
  ],

  'c-reading': [
    {
      title: 'Lesson 1: Skimming for the Main Idea',
      duration: '12:45',
      level: 'Intermediate (B1)',
      summary: 'Grasp the core message of an English article in 60 seconds using titles and topic sentences.',
      explanation: 'Skimming means reading quickly for the overall idea: read the title, the first sentence of each paragraph, and the final concluding line.',
      readingPassage: 'Libraries remain vital centers of learning across the world. Beyond lending printed books, modern libraries offer quiet spaces for students to study, free community workshops, and reading clubs that bring neighbors together. Whether a learner is preparing for an English exam or discovering a new novel, libraries encourage lifelong curiosity.',
      examples: [
        { label: 'Main Idea', english: 'Libraries support lifelong learning through books, study spaces, and community programs.' }
      ],
      quiz: [
        {
          id: 'r1-q1',
          question: 'What is the main idea of the passage?',
          options: ['Libraries only sell novels', 'Libraries are important community centers for learning', 'Students should stop reading books', 'Libraries are always noisy'],
          correctIndex: 1,
          explanation: 'Every sentence reinforces how libraries support study, workshops, reading clubs, and lifelong curiosity.'
        }
      ],
      materials: [{ name: 'Skimming_Practice_Pack.pdf', size: '780 KB' }]
    },
    {
      title: 'Lesson 2: Scanning for Facts & Dates',
      duration: '11:40',
      level: 'Intermediate (B1)',
      summary: 'Move your eyes quickly to locate exact names, numbers, and answers inside a longer text.',
      explanation: 'Do not read every word when scanning. Look directly for capital letters (names/places), digits (dates/prices), or exact keywords from the question.',
      readingPassage: 'The Horn of Africa Language Festival will take place in Jigjiga from October 14 to October 16, 2026. Over 350 teachers and students are expected to attend daily sessions on English speaking, poetry reading, and literature analysis. Morning workshops begin at 8:30 AM and registration is completely free for university students.',
      examples: [
        { label: 'Scanned Fact', english: 'Date: October 14–16, 2026 | Attendance: 350+ | Start time: 8:30 AM.' }
      ],
      quiz: [
        {
          id: 'r2-q1',
          question: 'When do the morning workshops start?',
          options: ['8:00 AM', '8:30 AM', '9:00 AM', '10:14 AM'],
          correctIndex: 1,
          explanation: 'Scanning for "AM" immediately finds "8:30 AM".'
        }
      ],
      materials: [{ name: 'Scanning_Exercises_B1.pdf', size: '690 KB' }]
    },
    {
      title: 'Lesson 3: Guessing Vocabulary in Context',
      duration: '14:20',
      level: 'Upper Intermediate (B2)',
      summary: 'Use surrounding clues in sentences to understand unfamiliar words without stopping to open a dictionary.',
      explanation: 'Authors often provide definition clues, contrast clues ("but", "although"), or example clues ("such as") right next to a difficult word.',
      readingPassage: 'Although the hike up the mountain was arduous, the students refused to give up. After four tiring hours of climbing steep rocks, they finally reached the summit and celebrated the breathtaking view.',
      examples: [
        { label: 'Context Clue', english: '"arduous" = very difficult / tiring. Clue: "tiring hours of climbing steep rocks".' }
      ],
      quiz: [
        {
          id: 'r3-q1',
          question: 'In the passage, "arduous" most closely means:',
          options: ['easy and quick', 'very difficult and tiring', 'cold and rainy', 'boring'],
          correctIndex: 1,
          explanation: 'Clues like "refused to give up" and "four tiring hours of climbing steep rocks" show arduous means very difficult.'
        }
      ],
      materials: [{ name: 'Context_Clues_Worksheet.pdf', size: '830 KB' }]
    },
    {
      title: 'Lesson 4: Inference & Author Purpose',
      duration: '15:15',
      level: 'Upper Intermediate (B2)',
      summary: 'Read between the lines to understand what the writer implies without stating directly.',
      explanation: 'Inference = Text Evidence + Logical Thinking. Ask yourself: Why did the author choose this example or emotional word?',
      readingPassage: 'When Omar walked into the room with a soaked umbrella and shivering shoulders, everyone instantly rushed to hand him a dry towel and a warm cup of spiced tea.',
      examples: [
        { label: 'Inference', english: 'It was raining heavily and cold outside (even though the word "rain" is not written).' }
      ],
      quiz: [
        {
          id: 'r4-q1',
          question: 'What can you reasonably infer about the weather?',
          options: ['It was sunny and hot', 'It was raining and cold', 'It was dusty and dry', 'It was summer noon'],
          correctIndex: 1,
          explanation: 'A "soaked umbrella" and "shivering shoulders" clearly imply heavy rain and cold weather.'
        }
      ],
      materials: [{ name: 'Inference_Skills_B2.pdf', size: '790 KB' }]
    }
  ],

  'c-writing': [
    {
      title: 'Lesson 1: Writing Strong Paragraphs',
      duration: '14:00',
      level: 'Intermediate (B1)',
      summary: 'Build cohesive paragraphs with a Topic Sentence, Supporting Sentences, and a Concluding Sentence.',
      explanation: 'A great English paragraph focuses on ONE main idea. Start with a clear Topic Sentence, add 2–3 supporting details or examples, and wrap up with a Concluding Sentence.',
      writingPrompt: 'Write a short 4-sentence paragraph explaining why learning English is important for your future.',
      modelAnswer: 'Learning English opens valuable doors for my future. First, it allows me to read international books and attend global courses with ease. Second, strong English communication helps me connect with people from different cultures and apply for better jobs. For these reasons, I practice English every single day.',
      examples: [
        { label: 'Topic Sentence', english: 'Reading every evening is one of the best habits for improving English.' }
      ],
      quiz: [
        {
          id: 'w1-q1',
          question: 'What is the purpose of a Topic Sentence?',
          options: ['To end the whole essay', 'To introduce the main idea of the paragraph', 'To list random dates', 'To greet the teacher'],
          correctIndex: 1,
          explanation: 'The topic sentence states the single main idea that the rest of the paragraph supports.'
        }
      ],
      materials: [{ name: 'Paragraph_Structure_Guide.pdf', size: '840 KB' }]
    },
    {
      title: 'Lesson 2: Formal Emails & Polite Requests',
      duration: '13:30',
      level: 'Upper Intermediate (B2)',
      summary: 'Write clear, respectful emails to teachers, universities, and employers.',
      explanation: 'Every formal email needs: 1) Clear Subject Line, 2) Formal Greeting (Dear Mr./Ms. ___ / Dear Admissions Team), 3) Polite Purpose Statement ("I am writing to inquire about..."), 4) Specific details, and 5) Professional Closing ("Sincerely," / "Kind regards,").',
      writingPrompt: 'Write a short formal email asking your teacher for clarification on tomorrow’s grammar assignment.',
      modelAnswer: 'Subject: Question About Grammar Assignment\n\nDear Prof. Amina,\n\nI hope you are well. I am writing to ask for a brief clarification regarding Exercise 3 in tomorrow’s grammar assignment. Could you please confirm whether we should write the answers in both active and passive voice?\n\nThank you very much for your time.\n\nKind regards,\nHassan Ali',
      examples: [
        { label: 'Polite Closing', english: 'I look forward to hearing from you. Kind regards,' }
      ],
      quiz: [
        {
          id: 'w2-q1',
          question: 'Which opening is BEST for a formal email?',
          options: ['Hey bro,', 'Yo teacher!', 'Dear Prof. Amina,', 'Listen here,'],
          correctIndex: 2,
          explanation: '"Dear + Title + Name," is the standard respectful formal greeting.'
        }
      ],
      materials: [{ name: 'Formal_Email_Templates.pdf', size: '760 KB' }]
    },
    {
      title: 'Lesson 3: Opinion & Persuasive Essays',
      duration: '16:15',
      level: 'Upper Intermediate (B2)',
      summary: 'Plan clear essays with a thesis statement, body paragraphs, counter-argument, and conclusion.',
      explanation: 'Use the 4-paragraph blueprint: Introduction (hook + thesis), Body 1 (strongest reason + example), Body 2 (second reason + brief counter-view), and Conclusion (restate thesis + final thought).',
      writingPrompt: 'Should every student practice speaking aloud daily? Outline your thesis and 2 supporting points.',
      modelAnswer: 'Thesis: Daily speaking practice is essential because it builds both confidence and muscle memory for pronunciation. Point 1: Reading silently improves recognition, yet speaking trains quick recall. Point 2: Short five-minute monologues lower hesitation during real interviews.',
      examples: [
        { label: 'Thesis Statement', english: 'Consistent speaking practice, combined with reading, is the fastest path to fluency.' }
      ],
      quiz: [
        {
          id: 'w3-q1',
          question: 'Where does the Thesis Statement usually appear in an essay?',
          options: ['At the end of the introduction', 'Only on the cover page', 'Inside the bibliography', 'Before the title'],
          correctIndex: 0,
          explanation: 'The thesis statement normally closes the introductory paragraph and states your central argument.'
        }
      ],
      materials: [{ name: 'Essay_Blueprint_B2.pdf', size: '950 KB' }]
    },
    {
      title: 'Lesson 4: Punctuation & Proofreading Skills',
      duration: '12:20',
      level: 'Upper Intermediate (B2)',
      summary: 'Fix commas, apostrophes, capital letters, and run-on sentences before submitting your writing.',
      explanation: 'Remember the essentials: capitalize sentence starts, "I", days, months, languages, and countries. Use apostrophes for contractions (don’t, it’s) and possession (Amina’s book), NEVER for simple plurals (books, NOT book’s).',
      examples: [
        { label: 'Apostrophe Rule', english: 'It’s (it is) raining, and the bird hurt its wing.' }
      ],
      quiz: [
        {
          id: 'w4-q1',
          question: 'Choose the sentence with CORRECT punctuation:',
          options: ['amina studies english on monday.', 'Amina studies English on Monday.', 'Amina studies english on monday.', 'Amina, studies English on Monday.'],
          correctIndex: 1,
          explanation: 'Names (Amina), languages (English), and days of the week (Monday) must all be capitalized.'
        }
      ],
      materials: [{ name: 'Punctuation_Checklist.pdf', size: '610 KB' }]
    }
  ],

  'c-phrasal-verbs': [
    {
      title: 'Lesson 1: Essential Daily Phrasal Verbs (GET & TAKE)',
      duration: '13:45',
      level: 'Advanced (C1)',
      summary: 'Master common phrasal verbs built with GET and TAKE with clear definitions and examples.',
      explanation: 'A phrasal verb combines a verb + particle (preposition/adverb) to create a brand-new meaning that is often different from the original verb.',
      vocabulary: [
        { word: 'Get along (with)', pos: 'phrasal verb', meaning: 'To have a friendly relationship with someone', example: 'I get along well with my classmates.' },
        { word: 'Get over', pos: 'phrasal verb', meaning: 'To recover from an illness or setback', example: 'She got over the flu quickly.' },
        { word: 'Take off', pos: 'phrasal verb', meaning: 'To leave the ground (plane) or remove clothing', example: 'The plane took off on time.' },
        { word: 'Take care of', pos: 'phrasal verb', meaning: 'To look after or be responsible for', example: 'Please take care of your health.' }
      ],
      examples: [
        { label: 'In Context', english: 'Don’t worry—you will get over that mistake and move forward.' }
      ],
      quiz: [
        {
          id: 'pv1-q1',
          question: 'What does "get along with" mean?',
          options: ['To argue loudly', 'To have a friendly relationship with', 'To lose a ticket', 'To wake up early'],
          correctIndex: 1,
          explanation: '"Get along with someone" means to have a good, friendly relationship with them.'
        }
      ],
      materials: [{ name: 'GET_TAKE_Phrasal_Verbs.pdf', size: '820 KB' }]
    },
    {
      title: 'Lesson 2: Work & Study Phrasal Verbs (PUT & LOOK)',
      duration: '14:10',
      level: 'Advanced (C1)',
      summary: 'Learn practical phrasal verbs for deadlines, research, patience, and anticipation.',
      explanation: 'Notice how changing a single word after "look" or "put" shifts the entire meaning: look up (find info), look into (investigate), look forward to (anticipate happily).',
      vocabulary: [
        { word: 'Put off', pos: 'phrasal verb', meaning: 'To postpone or delay something', example: 'Don’t put off your homework until midnight.' },
        { word: 'Put up with', pos: 'phrasal verb', meaning: 'To tolerate something unpleasant', example: 'It is hard to put up with loud noise.' },
        { word: 'Look into', pos: 'phrasal verb', meaning: 'To investigate or examine carefully', example: 'The school will look into your request.' },
        { word: 'Look forward to', pos: 'phrasal verb', meaning: 'To feel excited about something upcoming', example: 'I look forward to seeing you soon.' }
      ],
      examples: [
        { label: 'Notice -ing!', english: 'I look forward to meeting you. ("to" is a preposition here, so use V-ing!)' }
      ],
      quiz: [
        {
          id: 'pv2-q1',
          question: 'Complete: "I really look forward to ___ from you."',
          options: ['hear', 'heard', 'hearing', 'hears'],
          correctIndex: 2,
          explanation: 'After "look forward to", always use a noun or a gerund (V-ing): "hearing".'
        }
      ],
      materials: [{ name: 'PUT_LOOK_Phrasal_Verbs.pdf', size: '760 KB' }]
    },
    {
      title: 'Lesson 3: Separable vs. Inseparable Phrasal Verbs',
      duration: '12:55',
      level: 'Advanced (C1)',
      summary: 'Avoid the #1 phrasal verb mistake by mastering pronoun word order.',
      explanation: 'With separable phrasal verbs (turn on, pick up, fill out), a PRONOUN MUST go in the middle: "Turn IT on" (CORRECT), NOT "Turn on it" (WRONG). With inseparable phrasal verbs (look after, run into), the object always stays at the end: "Look after her."',
      examples: [
        { label: 'Separable', english: 'Please fill out the form. / Please fill it out.' },
        { label: 'Inseparable', english: 'She looked after her little brother. / She looked after him.' }
      ],
      quiz: [
        {
          id: 'pv3-q1',
          question: 'Which sentence is CORRECT?',
          options: ['Turn off it.', 'Turn it off.', 'It turn off.', 'Off turn it.'],
          correctIndex: 1,
          explanation: '"Turn off" is separable, so the pronoun "it" MUST sit between "turn" and "off".'
        }
      ],
      materials: [{ name: 'Separable_Rules_Chart.pdf', size: '640 KB' }]
    }
  ],

  'c-english-idioms': [
    {
      title: 'Lesson 1: Everyday Life & Study Idioms',
      duration: '11:45',
      level: 'Advanced (C1)',
      summary: 'Understand real figurative meanings vs. literal words in everyday English.',
      explanation: 'Idioms cannot be translated word for word. Learn the whole expression as a single unit of meaning.',
      vocabulary: [
        { word: 'A piece of cake', pos: 'idiom', meaning: 'Something extremely easy to do', example: 'The vocabulary quiz was a piece of cake.' },
        { word: 'Hit the books', pos: 'idiom', meaning: 'To study seriously and with focus', example: 'I need to hit the books tonight.' },
        { word: 'Under the weather', pos: 'idiom', meaning: 'Feeling slightly sick or unwell', example: 'He stayed home feeling under the weather.' },
        { word: 'Break a leg', pos: 'idiom', meaning: 'Good luck! (used before a test or performance)', example: 'Break a leg on your speaking exam!' }
      ],
      examples: [
        { label: 'Usage', english: 'Thanks to our preparation, the grammar test was a piece of cake!' }
      ],
      quiz: [
        {
          id: 'i1-q1',
          question: 'What does "hit the books" mean?',
          options: ['Throw books away', 'Study hard', 'Buy new shelves', 'Close the library'],
          correctIndex: 1,
          explanation: '"Hit the books" is a friendly idiom meaning "to study seriously".'
        }
      ],
      materials: [{ name: 'Everyday_Idioms_Guide.pdf', size: '710 KB' }]
    },
    {
      title: 'Lesson 2: Time, Effort & Money Idioms',
      duration: '12:25',
      level: 'Advanced (C1)',
      summary: 'Express frequency, ending work, and high prices like a fluent speaker.',
      explanation: 'Use these colorful expressions in informal conversations to describe habits, expenses, and hard work.',
      vocabulary: [
        { word: 'Once in a blue moon', pos: 'idiom', meaning: 'Very rarely; almost never', example: 'We only eat out once in a blue moon.' },
        { word: 'Call it a day', pos: 'idiom', meaning: 'To stop working for the rest of the day', example: 'We have studied enough—let’s call it a day.' },
        { word: 'Cost an arm and a leg', pos: 'idiom', meaning: 'To be extremely expensive', example: 'That ticket cost an arm and a leg.' }
      ],
      examples: [
        { label: 'Time', english: 'He visits the city only once in a blue moon.' }
      ],
      quiz: [
        {
          id: 'i2-q1',
          question: 'When someone says "Let’s call it a day", they want to:',
          options: ['Wake up early', 'Stop working for the day', 'Start a new project', 'Buy a calendar'],
          correctIndex: 1,
          explanation: '"Call it a day" means to finish and stop working until tomorrow.'
        }
      ],
      materials: [{ name: 'Time_Money_Idioms.pdf', size: '640 KB' }]
    },
    {
      title: 'Lesson 3: Workplace & Communication Idioms',
      duration: '12:50',
      level: 'Advanced (C1)',
      summary: 'Understand team expressions commonly heard in international meetings and emails.',
      explanation: 'Business conversations frequently use teamwork idioms to talk about agreement, starting tasks, and helping colleagues relax.',
      vocabulary: [
        { word: 'On the same page', pos: 'idiom', meaning: 'Sharing the exact same understanding or agreement', example: 'Let’s make sure we are all on the same page.' },
        { word: 'Break the ice', pos: 'idiom', meaning: 'To make people feel relaxed in a new situation', example: 'A quick game helped break the ice in class.' },
        { word: 'Get the ball rolling', pos: 'idiom', meaning: 'To begin a project, meeting, or activity', example: 'Let’s get the ball rolling with introductions.' }
      ],
      examples: [
        { label: 'Meeting', english: 'Before we start, let’s make sure everyone is on the same page.' }
      ],
      quiz: [
        {
          id: 'i3-q1',
          question: 'What does "break the ice" mean?',
          options: ['Drop a cup', 'Make people feel comfortable at the start', 'Cancel the meeting', 'Speak quietly'],
          correctIndex: 1,
          explanation: '"Break the ice" means easing nervousness so people start chatting comfortably.'
        }
      ],
      materials: [{ name: 'Workplace_Idioms_C1.pdf', size: '690 KB' }]
    }
  ],

  'c-english-exercises': [
    {
      title: 'Lesson 1: Grammar, Voice & Speech Mastery Drill',
      duration: '15:00',
      level: 'Proficiency (C2)',
      summary: 'Comprehensive interactive test covering Active/Passive Voice, Direct/Indirect Speech, Modal Verbs, and Prepositions.',
      explanation: 'Read each sentence carefully and pay attention to tense backshift, passive BE + V3 structure, modal verb rules, and preposition collocations.',
      examples: [
        { label: 'Reminder', english: 'Active -> Passive requires BE + V3. Reported Speech shifts tense one step back.' }
      ],
      quiz: [
        {
          id: 'ex1-q1',
          question: 'Passive Voice: "Scientists have discovered a new method."',
          options: ['A new method has discovered.', 'A new method has been discovered by scientists.', 'A new method was discovered by scientists.', 'A new method is discovering.'],
          correctIndex: 1,
          explanation: 'Present Perfect Active (have + V3) becomes Present Perfect Passive (has/have + been + V3).'
        },
        {
          id: 'ex1-q2',
          question: 'Reported Speech: She asked, "Will you attend the seminar?"',
          options: ['She asked if I will attend the seminar.', 'She asked if I would attend the seminar.', 'She asked that I attend.', 'She asked will I attend.'],
          correctIndex: 1,
          explanation: 'Yes/No reported questions use "if/whether" + statement order + backshifted verb (will -> would).'
        },
        {
          id: 'ex1-q3',
          question: 'Choose the right preposition: "He is very good ___ explaining complex grammar."',
          options: ['in', 'on', 'at', 'with'],
          correctIndex: 2,
          explanation: 'The correct English collocation is "good AT + V-ing/noun".'
        }
      ],
      materials: [{ name: 'C2_Grammar_Answer_Key.pdf', size: '1.1 MB' }]
    },
    {
      title: 'Lesson 2: All 12 Tenses Proficiency Challenge',
      duration: '16:00',
      level: 'Proficiency (C2)',
      summary: 'Identify and apply all 12 tenses accurately under exam conditions.',
      explanation: 'Match the signal word (by next year, while, since, already, every morning) to its exact tense formula.',
      examples: [
        { label: 'Formula Check', english: 'will have been + V-ing = Future Perfect Continuous.' }
      ],
      quiz: [
        {
          id: 'ex2-q1',
          question: '"By the time the train arrived, we ___ for two hours."',
          options: ['wait', 'were waiting', 'had been waiting', 'have waited'],
          correctIndex: 2,
          explanation: 'Duration leading up to a past event requires Past Perfect Continuous ("had been waiting").'
        },
        {
          id: 'ex2-q2',
          question: '"At this time tomorrow, they ___ their final exam."',
          options: ['will be taking', 'took', 'have taken', 'take'],
          correctIndex: 0,
          explanation: '"At this time tomorrow" signals Future Continuous ("will be + V-ing").'
        }
      ],
      materials: [{ name: 'All_12_Tenses_Exam_Pack.pdf', size: '1.4 MB' }]
    },
    {
      title: 'Lesson 3: Vocabulary, Phrasal Verbs & Idioms Test',
      duration: '14:00',
      level: 'Proficiency (C2)',
      summary: 'Challenge your range with nuanced vocabulary, separable phrasal verbs, and idioms.',
      explanation: 'Advanced proficiency combines accurate literal meanings with natural figurative expressions.',
      examples: [
        { label: 'Strategy', english: 'Eliminate options that do not match the sentence tone or grammar pattern.' }
      ],
      quiz: [
        {
          id: 'ex3-q1',
          question: 'Choose the best replacement for "postpone" in everyday speech:',
          options: ['put off', 'get over', 'look after', 'break the ice'],
          correctIndex: 0,
          explanation: '"Put off" is the exact phrasal verb synonym for "postpone".'
        },
        {
          id: 'ex3-q2',
          question: 'If a task is "a piece of cake", it is:',
          options: ['very expensive', 'extremely easy', 'impossible', 'sweet food only'],
          correctIndex: 1,
          explanation: '"A piece of cake" means very easy.'
        }
      ],
      materials: [{ name: 'C2_Vocab_Idioms_Quiz.pdf', size: '980 KB' }]
    },
    {
      title: 'Lesson 4: Final C2 Reading & Writing Assessment',
      duration: '18:00',
      level: 'Proficiency (C2)',
      summary: 'Synthesize comprehension and formal writing precision in your final proficiency check.',
      explanation: 'Carefully evaluate author nuance, inference, and concise formal academic phrasing.',
      readingPassage: 'True fluency is rarely achieved through passive memorization alone. Learners who reach proficiency deliberately cycle between input—reading rich articles and listening to diverse voices—and output, such as writing reasoned essays and engaging in spontaneous conversations. Errors cease to be signs of failure and instead become precise feedback guiding the next stage of mastery.',
      writingPrompt: 'In 3–4 crisp sentences, explain how turning mistakes into feedback helps language learners progress.',
      modelAnswer: 'Viewing errors as diagnostic feedback accelerates language acquisition by pinpointing exact gaps in grammar or word choice. Rather than avoiding difficult structures out of fear, proficient learners test new expressions in real dialogue and refine them after reflection. Over time, this cycle transforms hesitation into accurate, effortless fluency.',
      examples: [
        { label: 'C2 Vocabulary', english: 'Deliberately = on purpose | Spontaneous = natural, unplanned.' }
      ],
      quiz: [
        {
          id: 'ex4-q1',
          question: 'According to the passage, how should proficient learners view errors?',
          options: ['As reasons to quit', 'As precise feedback for improvement', 'As proof they lack talent', 'As something to ignore completely'],
          correctIndex: 1,
          explanation: 'The final sentence explains that errors become "precise feedback guiding the next stage of mastery".'
        }
      ],
      materials: [{ name: 'Final_C2_Proficiency_Guide.pdf', size: '1.5 MB' }]
    }
  ]
};
