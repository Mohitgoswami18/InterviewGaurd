export const studentData = {
  id: "STU-1001",
  name: "Rahul Sharma",
  email: "rahul.sharma@example.com",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul",
  college: "Indian Institute of Technology",
  course: "B.Tech",
  branch: "Computer Science",
};

export const dashboardStats = {
  overallScore: 78,
  interviewsCompleted: 6,
  mcqsAttempted: 120,
  currentStreak: 4,
};

export const recentPerformance = [
  {
    id: 1,
    title: "Java Fundamentals",
    type: "Technical",
    score: 78,
    date: "Today",
    status: "Completed",
  },
  {
    id: 2,
    title: "DSA Interview",
    type: "Technical",
    score: 71,
    date: "Yesterday",
    status: "Completed",
  },
  {
    id: 3,
    title: "HR Interview",
    type: "Behavioral",
    score: 84,
    date: "Sep 6",
    status: "Completed",
  },
];

export const mcqQuestions = [
  {
    id: 1,
    subject: "Java",
    difficulty: "Intermediate",
    question: "Which keyword is used to inherit a class in Java?",
    options: ["extends", "implements", "inherits", "super"],
    correctAnswer: "extends",
  },
  {
    id: 2,
    subject: "Java",
    difficulty: "Intermediate",
    question: "What is the size of an int variable in Java?",
    options: ["8 bit", "16 bit", "32 bit", "64 bit"],
    correctAnswer: "32 bit",
  },
  {
    id: 3,
    subject: "Java",
    difficulty: "Intermediate",
    question: "Which of the following is not a Java features?",
    options: ["Dynamic", "Architecture Neutral", "Use of pointers", "Object-oriented"],
    correctAnswer: "Use of pointers",
  },
  {
    id: 4,
    subject: "Java",
    difficulty: "Intermediate",
    question: "What is the default value of a local variable?",
    options: ["null", "0", "Depends on data type", "Not assigned"],
    correctAnswer: "Not assigned",
  },
  {
    id: 5,
    subject: "Java",
    difficulty: "Intermediate",
    question: "Which statement is true about Java?",
    options: ["Java is a sequence-dependent programming language", "Java is a code dependent programming language", "Java is a platform-dependent programming language", "Java is a platform-independent programming language"],
    correctAnswer: "Java is a platform-independent programming language",
  },
];

export const interviewQuestions = [
  {
    id: 1,
    text: "Tell me about yourself.",
    type: "Behavioral"
  },
  {
    id: 2,
    text: "Explain the four principles of OOP.",
    type: "Technical"
  },
  {
    id: 3,
    text: "Explain polymorphism with a practical example.",
    type: "Technical"
  },
  {
    id: 4,
    text: "What is the difference between an Array and ArrayList?",
    type: "Technical"
  },
  {
    id: 5,
    text: "How would you optimize a slow database query?",
    type: "Technical"
  },
  {
    id: 6,
    text: "Explain normalization in databases.",
    type: "Technical"
  },
  {
    id: 7,
    text: "What is a process vs thread?",
    type: "Technical"
  },
  {
    id: 8,
    text: "Explain REST APIs.",
    type: "Technical"
  },
  {
    id: 9,
    text: "How does authentication work?",
    type: "Technical"
  },
  {
    id: 10,
    text: "Why should we hire you?",
    type: "Behavioral"
  }
];

export const mcqResultData = {
  score: 78,
  total: 100,
  correct: 16,
  incorrect: 4,
  accuracy: 80,
  timeTaken: "12m 34s",
  strengths: ["Java OOP", "Collections", "Basic Syntax"],
  needsImprovement: ["Exception Handling", "Multithreading"]
};

export const feedbackMetrics = {
  technical: 74,
  communication: 82,
  confidence: 81,
  clarity: 76,
  relevance: 80
};

export const questionAnalysis = [
  {
    id: 3,
    title: "Polymorphism in Java",
    technical: 8,
    communication: 8,
    clarity: 7,
    feedback: "Your explanation was technically correct, but the example could have been more specific."
  },
  {
    id: 5,
    title: "Optimize slow database query",
    technical: 6,
    communication: 9,
    clarity: 8,
    feedback: "Good communication, but you missed mentioning indexing which is the most common optimization technique."
  }
];

export const interviewSummary = {
  questionsAnswered: 10,
  avgResponseTime: "1m 12s",
  technicalScore: 74,
  communicationScore: 82,
  goodPoints: "You explained the core concepts correctly and used relevant examples in most responses.",
  improvementPoints: "Some answers became less structured when explaining implementation details.",
  recommendation: "Use a simple structure: definition → explanation → example → practical application."
};
