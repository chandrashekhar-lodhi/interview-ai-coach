// InterviewAce AI - Core State Manager & Gemini API Client

// Initial Mock Database Data for a stunning first-time load
const DEFAULT_INTERVIEWS = [
  {
    id: "mock-int-1",
    role: "Senior Software Engineer (Frontend)",
    experience: "Senior (5-8 years)",
    type: "Technical",
    difficulty: "Hard",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000).toISOString(),
    status: "COMPLETED",
    overallScore: 84,
    readinessScore: 88,
    techScore: 86,
    commScore: 82,
    confScore: 85,
    feedback: JSON.stringify({
      strengths: "Excellent understanding of rendering cycles, virtualization techniques, and React 19 concurrent features. Strong communication clarity.",
      weaknesses: "Slight hesitation on system design tradeoffs regarding service workers caching. Speaks slightly fast when nervous.",
      improvements: "Work on pacing speech when discussing complex topics. Deep dive into background synchronization strategies."
    }),
    messages: [
      { sender: "AI", text: "Welcome to your senior frontend technical interview. Let's start with React fiber architecture. Can you explain how React reconciles components?" },
      { sender: "USER", text: "React reconciles components using the Fiber reconciler, which breaks reconciliation into small incremental units of work. It has two phases: the render phase, which is asynchronous and can be paused/aborted, and the commit phase, which is synchronous and updates the DOM." },
      { sender: "AI", text: "Good explanation of the render and commit phases. How does React 18's concurrent rendering leverage this architecture, specifically regarding transitions?" },
      { sender: "USER", text: "Concurrent rendering uses fibers to prioritize rendering. Actions wrapped in startTransition are marked as non-urgent. If a high-priority update (like user input) comes in, React pauses the render phase of the transition, updates the input, and then resumes the transition rendering." }
    ]
  },
  {
    id: "mock-int-2",
    role: "Junior Full Stack Developer",
    experience: "Fresher (0-1 years)",
    type: "HR & Behavioral",
    difficulty: "Easy",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 20 * 60 * 1000).toISOString(),
    status: "COMPLETED",
    overallScore: 72,
    readinessScore: 75,
    techScore: 68,
    commScore: 78,
    confScore: 71,
    feedback: JSON.stringify({
      strengths: "Genuine enthusiasm, polite, and structure behavioral responses using the STAR method effectively.",
      weaknesses: "Relies heavily on filler words ('like', 'um'). Needs more confidence in describing backend technical challenges.",
      improvements: "Slow down and pause instead of using filler words. Prepare structured stories for conflict resolution scenarios."
    }),
    messages: [
      { sender: "AI", text: "Hello! Thank you for joining. Tell me about a time you had to learn a new technology quickly to solve a problem." },
      { sender: "USER", text: "In my college project, we needed a database, and we decided to use MongoDB. I had only learned SQL before. So I spent 3 days watching tutorials, read the documentation, and successfully built a Node.js REST API using Mongoose." }
    ]
  }
];

const DEFAULT_RESUMES = [
  {
    id: "mock-res-1",
    filename: "alex_dev_resume.pdf",
    skills: "React, Node.js, Express, MongoDB, JavaScript, TypeScript, CSS3, REST APIs, Git, Unit Testing",
    atsScore: 78,
    feedback: JSON.stringify({
      missingKeywords: ["CI/CD", "Docker", "Webpack", "Tailwind CSS", "Redux"],
      density: "High density of 'JavaScript' and 'React'. Optimal density for frontend roles.",
      improvements: [
        "Include impact metrics (e.g., 'Improved load speed by 25%') rather than just listing responsibilities.",
        "Add a section detailing cloud deployment experience (e.g., Vercel, AWS).",
        "Introduce keywords related to agile methodologies and testing frameworks."
      ]
    }),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_ROADMAPS = [
  {
    id: "mock-road-1",
    title: "Senior Frontend Engineer Roadmap",
    plan30: "### Month 1: Advanced Frontend Architectures\n*   **Deep Dive Reconciler**: Read React Fiber codebase or detailed blogs. Understand fiber node structure.\n*   **Performance Metrics**: Focus on Core Web Vitals (LCP, FID, CLS). Master Chrome DevTools Performance tab.\n*   **Speaking Pacing**: Practice recording explanations of React rendering with a timer, aiming for 130-150 words per minute.",
    plan60: "### Month 2: Systems & Caching\n*   **Service Workers**: Write custom service workers for assets caching, background sync, and offline fallbacks.\n*   **Module Federation**: Build micro-frontends architectures using Webpack 5 module federation.\n*   **Behavioral Mocking**: Do 3 mock behavioral interviews using the STAR format for leadership scenarios.",
    plan90: "### Month 3: Staging & Mocking Coding Rounds\n*   **Algorithmic Optimizations**: Study dynamic programming and graphing algorithms for complex frontend state structures.\n*   **System Design Prep**: Draw structures for scaling collaborative tools (like Google Docs or Figma layout).\n*   **Final Review**: Take 2 technical system design assessments on InterviewAce.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Core Store (State Engine)
class Store {
  constructor() {
    this.listeners = [];
    this.loadState();
  }

  loadState() {
    try {
      this.user = JSON.parse(localStorage.getItem("ace_user")) || null;
      // Hard-wired Gemini API key (new AQ. format) — user can override via localStorage
      let storedKey = localStorage.getItem("ace_api_key") || "";
      // Migrate: If they have the old invalid placeholder key stored, clear it so they use the new hardcoded default
      if (storedKey === "AIzaSyBs1LHJpZK7_e5a23GxcStGjFnQUzAjDUQ") {
        storedKey = "";
        localStorage.removeItem("ace_api_key");
      }
      this.apiKey = storedKey || "AQ.Ab8RN6JieLWFhyY09LWM4s3cuJoSf9eFkXo4PPM6k-DRl1ywWA";
      this.apiModel = localStorage.getItem("ace_api_model") || "gemini-2.0-flash";
      this.interviews = JSON.parse(localStorage.getItem("ace_interviews"));
      this.resumes = JSON.parse(localStorage.getItem("ace_resumes"));
      this.roadmaps = JSON.parse(localStorage.getItem("ace_roadmaps"));

      // Seed default database if empty
      if (!this.interviews) {
        this.interviews = DEFAULT_INTERVIEWS;
        localStorage.setItem("ace_interviews", JSON.stringify(DEFAULT_INTERVIEWS));
      }
      if (!this.resumes) {
        this.resumes = DEFAULT_RESUMES;
        localStorage.setItem("ace_resumes", JSON.stringify(DEFAULT_RESUMES));
      }
      if (!this.roadmaps) {
        this.roadmaps = DEFAULT_ROADMAPS;
        localStorage.setItem("ace_roadmaps", JSON.stringify(DEFAULT_ROADMAPS));
      }
    } catch (e) {
      console.error("Error loading local storage", e);
      this.user = null;
      this.apiKey = "";
      this.interviews = DEFAULT_INTERVIEWS;
      this.resumes = DEFAULT_RESUMES;
      this.roadmaps = DEFAULT_ROADMAPS;
    }
  }

  saveState() {
    try {
      localStorage.setItem("ace_user", JSON.stringify(this.user));
      localStorage.setItem("ace_api_key", this.apiKey);
      localStorage.setItem("ace_api_model", this.apiModel || "gemini-2.0-flash");
      localStorage.setItem("ace_interviews", JSON.stringify(this.interviews));
      localStorage.setItem("ace_resumes", JSON.stringify(this.resumes));
      localStorage.setItem("ace_roadmaps", JSON.stringify(this.roadmaps));
      this.notify();
    } catch (e) {
      console.error("Error saving state", e);
    }
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(l => l(this));
  }

  // Auth Operations
  login(email, password) {
    // Simple mock authentication
    this.user = { id: "user-1", email, name: email.split("@")[0].toUpperCase(), createdAt: new Date().toISOString() };
    this.saveState();
    return true;
  }

  signup(name, email, password) {
    this.user = { id: "user-1", email, name, createdAt: new Date().toISOString() };
    this.saveState();
    return true;
  }

  logout() {
    this.user = null;
    this.saveState();
  }

  setApiKey(key) {
    this.apiKey = key;
    this.saveState();
  }

  setApiModel(model) {
    this.apiModel = model;
    this.saveState();
  }

  // Interview Sessions
  createInterview(role, experience, type, difficulty) {
    const id = "int-" + Math.random().toString(36).substr(2, 9);
    const newInt = {
      id,
      role,
      experience,
      type,
      difficulty,
      createdAt: new Date().toISOString(),
      completedAt: null,
      status: "IN_PROGRESS",
      overallScore: null,
      readinessScore: null,
      techScore: null,
      commScore: null,
      confScore: null,
      feedback: null,
      messages: []
    };
    this.interviews.unshift(newInt);
    this.saveState();
    return newInt;
  }

  addMessage(interviewId, sender, text, codeSolution = null, speechMetrics = null) {
    const interview = this.interviews.find(i => i.id === interviewId);
    if (!interview) return null;
    
    const message = {
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      sender,
      text,
      codeSolution,
      speechMetrics: speechMetrics ? JSON.stringify(speechMetrics) : null,
      evaluation: null,
      createdAt: new Date().toISOString()
    };
    interview.messages.push(message);
    this.saveState();
    return message;
  }

  updateInterviewScores(interviewId, scores, feedback) {
    const interview = this.interviews.find(i => i.id === interviewId);
    if (!interview) return;
    interview.overallScore = scores.overallScore;
    interview.readinessScore = scores.readinessScore;
    interview.techScore = scores.techScore;
    interview.commScore = scores.commScore;
    interview.confScore = scores.confScore;
    interview.feedback = JSON.stringify(feedback);
    interview.completedAt = new Date().toISOString();
    interview.status = "COMPLETED";
    this.saveState();
  }
}

// Instantiate global store
window.appStore = new Store();

async function callGemini(prompt, systemInstruction = "") {
  const apiKey = window.appStore.apiKey;
  if (!apiKey) {
    throw new Error("API_KEY_MISSING");
  }

  // Auto-detect endpoint based on key format
  // AQ. format = new Gemini Developer API (v1)
  // AIzaSy format = legacy endpoint (v1beta)
  const isNewFormat = apiKey.startsWith("AQ.");
  const model = window.appStore.apiModel || "gemini-2.0-flash";
  const baseUrl = isNewFormat
    ? `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`
    : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
      responseMimeType: "application/json"
    }
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [
        { text: systemInstruction }
      ]
    };
  }

  const response = await fetch(baseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API Error ${response.status}`);
  }

  const data = await response.json();
  const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textResponse) throw new Error("Empty response received from Gemini");

  // Strip markdown code fences if present (Gemini sometimes wraps JSON in ```)
  const cleaned = textResponse.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
  return JSON.parse(cleaned);
}


// High-fidelity fallback simulated mock database generator for preview without API keys
const MOCK_AI_RESPONSES = {
  HR: [
    "Thank you for sharing that. Behavioral questions are an important aspect of fit. In terms of working styles, how do you handle strict deadlines when resources are tight?",
    "That makes sense. Can you describe a conflict you had with a team member in a past project and how you resolved it?",
    "Great. What are your long-term career aspirations, and how do you think our platform / role aligns with those goals?"
  ],
  Technical: [
    "That is correct. Let's delve into data structures. How do you decide between using a Hash Map versus a Binary Search Tree for caching?",
    "Excellent comparison. Moving on to API design: what are the key differences between REST and GraphQL, and in what situations would you choose one over the other?",
    "Good tradeoffs. Let's talk about performance optimization: how would you optimize a slow loading page that fetches a large volume of dynamic database records?"
  ],
  "System Design": [
    "Nice architectural outline. If we need to design a URL shortening service (like Bit.ly) that handles 10,000 requests per second, how would you approach the caching and database sharding layers?",
    "Excellent details. How do you prevent hash collisions when short URLs are generated, and what load balancing algorithm would you configure?",
    "Solid design. How would you secure this system against distributed rate-limiting and malicious scraper scripts?"
  ],
  Coding: [
    "Let's solve a programming challenge. Write a function that takes an array of integers and an integer target, returning the indices of the two numbers that add up to the target. Write code in the editor.",
    "Excellent. Can you optimize this to run in O(N) time and O(N) space complexity? Please update the code in the editor.",
    "Terrific! Let's examine potential edge cases: what happens if the array is empty, contains negative values, or has multiple duplicate pairs?"
  ]
};

// Mock Feedback Generator
function generateMockFeedback(userAnswer, index, type) {
  const scores = {
    technical: Math.floor(Math.random() * 20) + 75,
    communication: Math.floor(Math.random() * 20) + 75,
    confidence: Math.floor(Math.random() * 25) + 70,
    clarity: Math.floor(Math.random() * 20) + 78
  };
  
  return {
    evaluation: {
      TechnicalScore: scores.technical,
      CommunicationScore: scores.communication,
      ConfidenceScore: scores.confidence,
      ClarityScore: scores.clarity,
      Strengths: "Demonstrates standard command of basic terminology. Structuring response with context is highly positive.",
      Weaknesses: "Could explain specific trade-offs or implementation challenges in more detail.",
      MissingConcepts: ["Resource bounds", "Performance bounds metrics"],
      ImprovedAnswer: `An improved answer would be: "When addressing this, I prioritize core scalability and establish strict measurement bounds (such as O(N) constraints) to ensure robustness."`,
      FollowUpQuestion: MOCK_AI_RESPONSES[type]?.[index % MOCK_AI_RESPONSES[type].length] || "Tell me more about your experience."
    }
  };
}

// Gemini Prompts Orchestration
const GeminiService = {
  async getNextQuestion(interview, userMessage = "") {
    if (!window.appStore.apiKey) {
      // Offline fallback simulator
      const pastUserMessages = interview.messages.filter(m => m.sender === "USER").length;
      const qIndex = pastUserMessages;
      const type = interview.type || "Technical";
      const nextQ = MOCK_AI_RESPONSES[type]?.[qIndex % MOCK_AI_RESPONSES[type].length] || "Can you elaborate on your core projects?";
      
      // Delay to simulate network
      await new Promise(r => setTimeout(r, 1500));
      return {
        question: nextQ,
        evaluation: userMessage ? generateMockFeedback(userMessage, qIndex - 1, type).evaluation : null
      };
    }

    const systemPrompt = `You are a professional, senior job interviewer conducting a mock interview.
Your role: ${interview.role}
Target experience: ${interview.experience}
Interview type: ${interview.type}
Difficulty: ${interview.difficulty}

If the user is joining the interview for the first time (no user message), generate a welcoming, highly professional first question.
If the user has provided an answer (userMessage), evaluate their answer and generate the next logical follow-up question.
Maintain strict professional demeanor, keeping context of past messages in mind.

You MUST respond strictly in the following JSON format:
{
  "question": "The next follow-up question to ask the candidate",
  "evaluation": {
    "TechnicalScore": 85, // Integer 1-100 rating their knowledge
    "CommunicationScore": 90, // Integer 1-100 rating their speech/clarity
    "ConfidenceScore": 80, // Integer 1-100 rating their certainty
    "ClarityScore": 88, // Integer 1-100 rating their structuring
    "Strengths": "Summary of strengths in their answer",
    "Weaknesses": "Summary of areas of improvement in their answer",
    "MissingConcepts": ["Concept A", "Concept B"], // Key ideas they omitted
    "ImprovedAnswer": "A highly polished, perfect version of how they should have answered this question"
  }
}
If there is no userMessage (first question), set "evaluation" to null.`;

    const chatContext = interview.messages.map(m => `${m.sender}: ${m.text}`).join("\n");
    const userPrompt = userMessage 
      ? `Here is the interview history:\n${chatContext}\n\nThe user's latest response: "${userMessage}".\nEvaluate this response and output the next question.`
      : `Start the interview. Say hello and ask the first relevant question.`;

    try {
      return await callGemini(userPrompt, systemPrompt);
    } catch (e) {
      console.error("Gemini Error:", e);
      throw e;
    }
  },

  async getFinalReport(interview) {
    if (!window.appStore.apiKey) {
      await new Promise(r => setTimeout(r, 2000));
      const overall = 78 + Math.floor(Math.random() * 12);
      return {
        overallScore: overall,
        readinessScore: overall + 3,
        techScore: overall - 2,
        commScore: overall + 2,
        confScore: overall + 1,
        feedback: {
          strengths: "Solid conceptual grasp. Structuring of arguments was crisp and professional. Demonstrated capability to explain trade-offs.",
          weaknesses: "Pacing could be optimized to avoid trailing sentences. Relied slightly too much on high-level statements where low-level implementation details were expected.",
          improvements: "Practice using quantitative metrics when describing project impact. Focus on deep-dive concurrency concepts."
        }
      };
    }

    const systemPrompt = `You are a Senior Career Coach and Technical Assessment Lead. 
Analyze the entire transcript of this completed interview mock session:
Role: ${interview.role}
Type: ${interview.type}
Difficulty: ${interview.difficulty}

Provide a comprehensive, high-quality assessment report. You must respond strictly in JSON format:
{
  "overallScore": 82, // Integer 1-100
  "readinessScore": 85, // Integer 1-100
  "techScore": 80, // Integer 1-100
  "commScore": 88, // Integer 1-100
  "confScore": 84, // Integer 1-100
  "feedback": {
    "strengths": "Bullet points or paragraph summary of strengths",
    "weaknesses": "Bullet points or paragraph summary of weaknesses",
    "improvements": "Specific recommendations and exercises to perform"
  }
}`;

    const chatTranscript = interview.messages.map(m => `${m.sender}: ${m.text}`).join("\n");
    const prompt = `Review this transcript:\n${chatTranscript}\nGenerate the final scorecard report.`;

    try {
      return await callGemini(prompt, systemPrompt);
    } catch (e) {
      console.error("Gemini final report error:", e);
      throw e;
    }
  },

  async analyzeResume(resumeText, targetRole = "Software Engineer") {
    if (!window.appStore.apiKey) {
      await new Promise(r => setTimeout(r, 2000));
      const randomScore = 70 + Math.floor(Math.random() * 20);
      return {
        atsScore: randomScore,
        skills: "JavaScript, React, Tailwind, HTML, CSS, Git, Webpack, Responsive Design, State Management",
        feedback: {
          missingKeywords: ["TypeScript", "CI/CD Pipelines", "Docker", "Jest Testing Framework", "Agile Methodologies"],
          density: "Highly optimized for core design templates. Good density of Web fundamentals.",
          improvements: [
            "Quantify accomplishments: change responsibilities to impact values (e.g. 'Improved web core performance by 15%').",
            "Incorporate industry-standard keywords like TypeScript and testing frameworks to pass rigid ATS parsers.",
            "Restructure layout to place professional project descriptions above technical school details."
          ]
        }
      };
    }

    const systemPrompt = `You are an expert Resume Reviewer and ATS System Auditor.
Analyze the provided resume text in comparison to the target role: "${targetRole}".
Determine skills, list key missing keywords, density advice, and bullet-point improvements to secure a higher placement.

You MUST respond strictly in the following JSON format:
{
  "atsScore": 75, // Integer 1-100
  "skills": "Comma-separated list of identified skills",
  "feedback": {
    "missingKeywords": ["Docker", "Kubernetes", "TypeScript", "CI/CD"],
    "density": "Evaluation of keywords densities in the copy",
    "improvements": [
      "Improvement suggestion 1",
      "Improvement suggestion 2",
      "Improvement suggestion 3"
    ]
  }
}`;

    const prompt = `Target Role: ${targetRole}\nResume Content:\n${resumeText}\nAnalyze and audit.`;

    try {
      return await callGemini(prompt, systemPrompt);
    } catch (e) {
      console.error("Gemini resume analysis error:", e);
      throw e;
    }
  },

  async generateRoadmap(performanceSummary, targetRole) {
    if (!window.appStore.apiKey) {
      await new Promise(r => setTimeout(r, 1800));
      return {
        title: `${targetRole || "Software Engineer"} Preparation Roadmap`,
        plan30: "### Month 1: Strengthening Core Engineering foundations\n*   **Conceptual Depth**: Practice mock assessments daily for 15 minutes.\n*   **Keywords Integration**: Re-align personal profile to contain industry buzzwords.\n*   **Speech Speed Mastery**: Focus on speaking deliberately, aiming to speak slower and pause more.",
        plan60: "### Month 2: Systems, Scale & Behavioral STAR cases\n*   **Behavioral Narratives**: Script out 4 STAR examples focusing on conflict, scale, failures, and speed.\n*   **Architectural Tradeoffs**: Learn load balancing strategies, caching paradigms, and microservices databases.\n*   **Mocking technical rounds**: Complete 5 coding simulations.",
        plan90: "### Month 3: Finalizing & Interviewing\n*   **Live testing rounds**: Engage in high-stakes, fast coding challenges under time constraints.\n*   **Salary Negotiation & Pitch**: Refine elevator speech.\n*   **Landing Offers**: Apply to targeted roles using optimized resume drafts."
      };
    }

    const systemPrompt = `You are a Senior Technical Recruiter and Career Mentor.
Based on the candidate's interview performance summary and their target job role, design a personalized 30, 60, and 90-day learning roadmap.
Use Markdown formatting for the plan contents.

You MUST respond strictly in the following JSON format:
{
  "title": "Roadmap title based on job role",
  "plan30": "Markdown content for 30-day timeline items",
  "plan60": "Markdown content for 60-day timeline items",
  "plan90": "Markdown content for 90-day timeline items"
}`;

    const prompt = `Target Role: ${targetRole}\nPerformance Summary of past mock sessions:\n${performanceSummary}\nGenerate a structured plan.`;

    try {
      return await callGemini(prompt, systemPrompt);
    } catch (e) {
      console.error("Gemini roadmap generation error:", e);
      throw e;
    }
  }
};

window.GeminiService = GeminiService;

// Voice Helper: speech synthesis wrapper
const VoiceAssistant = {
  speak(text, onEndCallback = null) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel(); // cancel current speak
    const cleanText = text.replace(/[`*#]/g, ''); // strip markdown chars
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Choose professional english voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.includes("en-US") && v.name.toLowerCase().includes("google")) || 
                         voices.find(v => v.lang.includes("en") && v.name.toLowerCase().includes("natural")) ||
                         voices.find(v => v.lang.includes("en"));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
    utterance.pitch = 1.0;
    utterance.rate = 1.05;
    
    if (onEndCallback) {
      utterance.onend = onEndCallback;
    }
    
    window.speechSynthesis.speak(utterance);
  },
  
  stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
};
// Populate voices list for browser
if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}
window.VoiceAssistant = VoiceAssistant;
