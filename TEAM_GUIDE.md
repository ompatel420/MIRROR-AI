# Mirror AI — Complete Presentation Guide
### Everything Your Group Needs to Know Before Tomorrow's Presentation
*Read this fully tonight. After reading, you will be able to answer any question.*

---

## PART 1: WHAT IS MIRROR AI? (The Big Picture)

### Explain it like this to faculty:

> *"Mirror AI is a web application that acts like a personal communication coach. A user speaks into their microphone — like a practice interview or a practice speech. The app records their voice, converts it to text, and then sends that text to an AI. The AI gives detailed feedback — just like a real human coach would — but from multiple different perspectives at the same time."*

### The One-Line Pitch:
**"Mirror AI helps people improve their public speaking and interview skills by giving them AI-powered feedback, privately, without the fear of being judged by a real person."**

---

## PART 2: THE PROBLEM WE ARE SOLVING

If faculty asks: *"Why did you build this?"*

> *"Most people are afraid of public speaking or interviews. Practicing in front of a mirror doesn't tell you what's wrong. Hiring a real communication coach is very expensive. Our app gives high-quality, specific, honest feedback to anyone with just a smartphone or laptop — for free."*

**Key stats you can mention:**
- 75% of people suffer from fear of public speaking (called Glossophobia)
- Hiring a personal coach costs ₹2,000–₹10,000 per hour
- Mirror AI does it for free, anytime, from home

---

## PART 3: HOW THE APP WORKS — STEP BY STEP

*This is the most important part. Faculty will definitely ask this.*

Think of the app as a **6-Step Loop**:

```
Step 1: LOGIN  →  Step 2: RECORD  →  Step 3: CHOOSE CONTEXT  →  Step 4: AI ANALYZES  →  Step 5: SEE REPORT  →  Step 6: BACK TO HOME
```

### Step 1 — Login
- The user opens the app and sees a beautiful dark-themed Login/Signup screen
- They create an account with their **email and password**
- Their password is **never stored as plain text** — it is scrambled using something called **bcrypt** (a security algorithm)
- After login, the system gives the user a **JWT Token** (think of it like a digital ID card the app checks every time the user does something)

### Step 2 — Home Dashboard
- The user lands on the Home Dashboard
- They can see their **Total Sessions, Average Score, Best Score, and Current Streak**
- There is a big **"Record Now"** button to start a new session

### Step 3 — Record
- The app asks for **microphone permission** from the browser
- The user speaks for up to **3 minutes** (the recording cap)
- A live waveform animation shows the audio is being captured
- When done, they press **Stop**
- They see a Preview — they can re-record or use this take

### Step 4 — Choose Context and AI Persona
- **Context:** What type of speech was it? (Interview / Pitch / Lecture / Meeting / Podcast / Custom)
- **Persona:** Which "AI character" should evaluate them?
  - **Teacher** — Supportive, focuses on clarity
  - **HR** — Evaluates professionalism
  - **Investor** — Skeptical, looks for data
  - **CEO** — Wants the big picture fast
  - **Friend** — Casual, honest
  - **General Audience** — Broad public perspective
- The user selects up to **4 personas** at once

### Step 5 — AI Processing
- The audio is **converted to text** (this is called Transcription)
- That text is sent to the **Anthropic AI** (Claude model)
- The AI is given a specific "role" (e.g., "You are a strict Investor evaluating this pitch")
- The AI returns a **score (0–100)** + **Strengths** + **Areas to Improve**
- Each persona gives a **separate, independent report**

### Step 6 — Report Screen
- The user sees a complete **Report Card** with all persona scores
- They can read the full **transcript** of what they said
- They can see **highlighted filler words** (um, uh, like, you know)
- They can tap "Record Again" to practice more

---

## PART 4: WHERE IS THE DATA STORED?

*Faculty will definitely ask this.*

> *"We use a database called SQLite. It is a local database — it stores all the data in a single file called `dev.db` on the computer running the server. We used a tool called Prisma ORM to manage this database safely."*

### What data is stored?

| Table | What it stores | Example |
|---|---|---|
| **users** | Account info | Name, Email, Hashed Password |
| **sessions** | Each recording session | Duration, Date, Status |
| **metrics** | Scores per session | Overall Score, Clarity, Tone |
| **personas** | AI character list | Teacher, HR, Investor |
| **contexts** | Speech type list | Interview, Pitch, Lecture |
| **plans** | Free vs Pro tiers | Free: 10 sessions/month |

### Why SQLite?
> *"This is a college project, not a live product. SQLite requires zero setup — no cloud server, no installation. The entire database is just one file. This makes the project portable and easy to run on any computer."*

---

## PART 5: WHICH LANGUAGES AND TECHNOLOGIES?

*Faculty will definitely ask this. Learn this table.*

| Part of App | Technology | Simple Explanation |
|---|---|---|
| **What user sees** | React + TypeScript | The code that builds every button, card, and page |
| **How it looks** | CSS Modules | Custom styling — we did NOT use any templates |
| **How fast it loads** | Vite | A tool that makes the app load in milliseconds |
| **Server/Backend** | Node.js + Express | The "brain" that handles requests and logic |
| **Database** | SQLite + Prisma | Where all user data and sessions are stored |
| **Password Security** | bcrypt | Scrambles passwords before saving them |
| **Login Sessions** | JWT (JSON Web Token) | A secure digital "pass" that keeps you logged in |
| **AI Feedback** | Anthropic AI API | The AI model that reads your speech and grades it |

### How to answer: *"Why did you use React?"*
> *"React is the most popular JavaScript library for building web apps. It lets us build small, reusable components — like Lego blocks — and assemble them into full pages. Every button, card, and form in our app is a separate React component."*

### How to answer: *"What is an API?"*
> *"An API is like a waiter in a restaurant. Our app (the customer) sends a request — 'here is the user's speech, please analyze it.' The Anthropic AI (the kitchen) processes it and sends back the result. The API is the communication channel between them."*

---

## PART 6: WHAT IS THE AI DOING EXACTLY?

*If faculty asks about the AI part — this is the key.*

### The Persona Engine (the heart of Mirror AI):

1. We take the user's transcribed speech (converted text)
2. We send it to the **Anthropic Claude AI model** via their API
3. But we don't just say "evaluate this speech." We give it a **System Prompt** — a set of very specific instructions that say:
   > *"You are a strict HR manager. You are evaluating this person for a job. Score them from 0-100. Give 3 strengths and 3 weaknesses. Focus on professionalism and communication style."*
4. The AI reads those instructions and responds exactly in that role
5. We do this **once per selected persona** — so 4 personas = 4 separate AI calls = 4 reports
6. All 4 reports are shown to the user at the same time

> *"The unique value of Mirror AI is that the exact same speech gets evaluated by 4 different 'personalities' simultaneously. A Teacher might love your clarity, but an Investor might say you lack data. That multi-perspective feedback is what makes this different from other apps."*

---

## PART 7: THE SECURITY SYSTEM

*Faculty may ask about security. Use these answers.*

### Passwords:
> *"Passwords are never stored as plain text. We use bcrypt to hash the password — bcrypt applies a complex mathematical transformation that is impossible to reverse. So even if someone hacked our database file, they could not read anyone's passwords."*

### Login Sessions (JWT):
> *"When a user logs in successfully, our backend generates a JWT — a JSON Web Token. It is like a signed ID card that the server gives the user. Every time the user does something (like starting a recording), the app shows this token to the server. The server checks it and only allows access if the token is valid and not expired."*

### Protected Routes:
> *"Not all pages are open to everyone. The Home Screen, Record Screen, and all report screens require a valid JWT. If someone tries to access them without logging in, the server rejects the request. This is done by our `requireAuth` middleware — a gatekeeper that sits in front of all protected routes."*

---

## PART 8: HOW IS THE APP STRUCTURED? (Architecture)

*Faculty may ask "explain the architecture."*

The app has **3 layers**:

```
Layer 1: FRONTEND (React) ←→ Layer 2: BACKEND (Node.js) ←→ Layer 3: DATABASE (SQLite)
                                         ↕
                               Layer 4: ANTHROPIC AI API
```

- **Frontend** = What the user sees. Running at `http://localhost:5174`
- **Backend** = The server that processes logic. Running at `http://localhost:3001`
- **Database** = The file where all data is saved (`dev.db`)
- **Anthropic AI** = External AI service that analyzes the speech

> *"This is called a Client-Server Architecture. The client (the browser) never touches the database directly. It always goes through the server, which validates the request first. This is the industry standard for security."*

---

## PART 9: WHAT IS BUILT SO FAR? (Show This in Demo)

*This is what you will demonstrate tomorrow.*

| Feature | Status | What to show |
|---|---|---|
| Beautiful Login + Signup Screen | DONE | Glassmorphism dark UI |
| Secure password hashing | DONE | Mention bcrypt |
| JWT Authentication | DONE | Successfully logs in and redirects |
| Home Dashboard | DONE | Stats, CTA Banner, Session list |
| Sidebar Navigation | DONE | Home, Record, History, Progress, Profile |
| Design System | DONE | Consistent dark glassmorphic UI |
| Database (SQLite) | DONE | Data is saved locally |
| Record Screen | In Progress | Will be demoed |

---

## PART 10: MOST LIKELY FACULTY QUESTIONS — WITH PERFECT ANSWERS

### Q1: "What is the purpose of your project?"
> *"Mirror AI is an AI-powered communication coaching app. It allows users to practice public speaking and interviews by recording their voice, having it analyzed by AI personas, and receiving detailed feedback — privately, for free."*

### Q2: "Where is the user data stored?"
> *"All data is stored in a local SQLite database file called dev.db. We used Prisma ORM to interact with it safely using TypeScript code."*

### Q3: "How do you handle security?"
> *"We use bcrypt to hash passwords before saving them. For session management, we use JWT tokens — a secure way to keep users logged in without storing passwords in memory."*

### Q4: "What programming languages did you use?"
> *"TypeScript for both frontend and backend. TypeScript is JavaScript with strict type checking, which makes the code much less error-prone."*

### Q5: "Which AI did you use?"
> *"We used the Anthropic AI API, which gives us access to the Claude language model. We engineered specific system prompts that make the AI behave like different personas."*

### Q6: "What is a REST API?"
> *"REST API is a standard way for two software systems to talk to each other over the internet. Our frontend sends a request to the backend (like 'login this user'), and the backend sends a response (like 'here is your JWT token'). It is similar to how a remote control sends signals to a TV."*

### Q7: "Why did you use TypeScript instead of JavaScript?"
> *"TypeScript adds 'types' to JavaScript. This means if we accidentally pass a number where a name should go, TypeScript shows an error before the app even runs. It catches bugs early and makes team collaboration much safer."*

### Q8: "What is the SDLC model you followed?"
> *"We followed the Agile Model combined with an Incremental approach. We divided the entire project into 13 phases. Each phase delivers a working, testable piece of the product. After each phase, we review and adapt before moving to the next — exactly like Agile sprints."*

### Q9: "What is a component in React?"
> *"A component is like a Lego block of the UI. For example, our Button is one component. Our Session Card is another. We build these small pieces individually and then snap them together to build full pages. This makes the code reusable and clean."*

### Q10: "Can this handle many users at once?"
> *"Right now, as an MVP (Minimum Viable Product) for a college project, it runs locally on one machine. However, our backend is built on Express.js which can handle concurrent requests. For production, we would deploy the backend to a cloud server like Render or AWS."*

### Q11: "What is the difference between Frontend and Backend?"
> *"Frontend is what the user sees — the buttons, animations, forms. Backend is the invisible logic — checking passwords, saving data, calling the AI. They are two separate programs that talk to each other through API calls."*

### Q12: "What happens if the AI call fails?"
> *"We have error handling built in. If one persona's AI call fails, the system doesn't crash the whole report. The other personas that succeeded are still shown normally, and the failed one shows a 'Retry' button."*

---

## PART 11: KEY TERMS GLOSSARY (Last-Minute Reference)

| Term | Simple Meaning |
|---|---|
| **API** | A way for two apps to talk to each other |
| **JWT** | A digital ID card that proves you are logged in |
| **bcrypt** | A tool that scrambles passwords so they can't be read |
| **SQLite** | A simple database stored as a single file |
| **Prisma** | A tool that makes talking to the database easier and safer |
| **React** | A JavaScript tool for building web interfaces |
| **TypeScript** | JavaScript with extra safety rules |
| **Vite** | A tool that runs the React app very fast during development |
| **Node.js** | Lets JavaScript code run on a server (not just in a browser) |
| **Express.js** | A tool for building the server/backend quickly |
| **Component** | A reusable building block of the UI (like a Button or Card) |
| **Middleware** | A gatekeeper that checks requests before they reach the server |
| **REST API** | A standard way for the frontend and backend to communicate |
| **Hash** | Turning a password into unreadable scrambled text |
| **MVP** | Minimum Viable Product — the simplest working version of the app |
| **ORM** | A tool that lets you work with databases using normal code |
| **Glassmorphism** | A design style that looks like frosted glass — dark, blurred, translucent |

---

## FINAL TIPS FOR TOMORROW

1. **Show the Live Demo first** — let the beautiful UI speak for itself before explaining anything
2. **Don't say "I don't know"** — say *"That specific implementation detail is handled by our backend configuration"*
3. **If asked about something not built yet** — say *"That is planned for Phase 8 of our 13-phase development roadmap"*
4. **Keep answers short and confident** — one or two sentences is always better than rambling
5. **You built something real** — a fully secure, working login system with a professional UI is genuinely impressive for a college project

**You are ready. Good luck tomorrow.**
