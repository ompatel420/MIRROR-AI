---
marp: true
theme: default
class: invert
---

# Mirror AI — Project Presentation Content

This document contains a comprehensive breakdown of the presentation content, including extra details, technical deep-dives, and speaker notes. The PPT maker can pick and choose from this expanded list to make the slides as detailed or as high-level as needed.

---

## Slide 1: Title Slide
* **Project Title:** Mirror AI - AI-Powered Public Speaking & Interview Coach
* **Tagline:** "Your private, intelligent virtual audience."
* **Subject Name (Code):** [Fill in your subject name & code here]
* **Team Members:** [Fill in your name(s)]
* **Team ID:** [Fill in your team ID]
* **Guide Name:** [Fill in your guide's name]
* **Logo:** [Insert GUNI Logo]

---

## Slide 2: Introduction
* **Overview:** Mirror AI is a full-stack, intelligent web application designed to help individuals overcome stage fright, improve their communication skills, and ace professional interviews in a zero-pressure environment.
* **Core Concept:** It acts as a private, AI-driven virtual audience. Users speak naturally into their microphone, and the AI evaluates their speech in real-time, providing constructive feedback just like a human coach would.
* **Target Audience:** College students preparing for campus placements, professionals looking to enhance their presentation skills, and startup founders practicing pitches.
* **Project Vision:** To democratize access to high-quality communication coaching by leveraging advanced Large Language Models, making practice affordable, accessible, and free of human judgment.
* ***Speaker Note:*** *"Think of Mirror AI as a flight simulator, but for human communication. You can crash and burn in our simulator without any real-world consequences, so you are perfectly prepared for the real thing."*

---

## Slide 3: Problem Statement
* **High Anxiety & Glossophobia:** Up to 75% of the population experiences some degree of speech anxiety. The pressure of human judgment often prevents people from practicing effectively.
* **Lack of Objective Feedback:** Practicing in front of a real mirror or recording a video of yourself doesn't provide objective, constructive feedback on tone, pacing, filler words, or content quality.
* **Expensive Alternatives:** Hiring professional communication coaches or utilizing enterprise-level interview software is financially out of reach for the average college student.
* **Generic Practice is Ineffective:** Standard practice doesn't adapt to specific real-world scenarios. Practicing for a casual podcast requires a completely different communication style than pitching to a strict venture capitalist.

---

## Slide 4: Proposed Solution (Work)
* **AI-Simulated Contexts:** We propose a web application that allows users to practice specific scenarios (e.g., Job Interview, Startup Pitch, Teaching, Podcast).
* **Persona-Driven Feedback Engine:** The system utilizes Large Language Models (LLMs) instructed to act as distinct personas (e.g., a "Strict CEO", an "Empathetic Teacher", or a "Skeptical Investor"). The AI evaluates the speech specifically through the lens of that persona.
* **Real-time Voice Analysis Pipeline:** The app captures audio via the browser, transcribes it into text, and feeds it into the AI analysis engine.
* **Actionable Insights & Rubrics:** Users receive a comprehensive breakdown after every session, including:
  * An overall performance score (0-100).
  * 3 key strengths (What went well).
  * 3 specific areas for improvement (What to fix).
  * A detailed breakdown of clarity, tone, and pacing.

---

## Slide 5: Key Features (Expanded)
* **Secure Authentication System:** Encrypted user accounts (Login/Signup/Password Reset) using industry-standard JWT (JSON Web Tokens) and bcrypt password hashing.
* **Custom Goal & Context Picker:** A dynamic UI where users define the exact parameters of their practice session before they hit record.
* **Proprietary Persona Engine:** A unique backend system that dynamically swaps AI system prompts to completely change how the AI grades the user based on the selected persona.
* **Historical Progress Tracking:** A dashboard where users can view past sessions, track their score improvements over time, and read historical transcripts.
* **Premium "Glassmorphism" UI/UX:** A highly responsive, modern interface featuring a dark-mode aesthetic with frosted glass elements and micro-animations to keep users engaged.

---

## Slide 6: System Requirements (Software & Hardware)

**Hardware Requirements (Minimum):**
* **Processor:** Intel Core i3 / AMD Ryzen 3 (Dual-core, 2.0 GHz) or higher
* **Memory:** 4 GB RAM (8 GB heavily recommended for running the development servers locally)
* **Storage:** 1 GB free space (SSD preferred for faster read/write speeds)
* **Peripherals:** Functional built-in or external microphone (mandatory for audio capture)
* **Network:** Active Broadband Internet Connection

**Software Requirements:**
* **OS:** Platform agnostic (Windows 10/11, macOS, Linux)
* **Browser:** Modern HTML5-compliant browser (Chrome, Edge, Firefox, Safari) with Web Audio API support.
* **Development Environment:** Node.js (v18+), npm, VS Code editor

---

## Slide 7: Technology Stack (Deep Dive)
* **Frontend (Client-Side - What the user sees):** 
  * **React 18 & TypeScript:** For building a robust, bug-free, interactive user interface.
  * **Vite:** A next-generation build tool that makes the development server blazing fast.
  * **Custom Vanilla CSS Modules:** We avoided bloated templates like Bootstrap, opting to build our own lightweight, highly customized CSS design system.
* **Backend (Server-Side - The brain of the app):** 
  * **Node.js & Express.js:** Handles all API requests, user routing, and data processing.
* **Database & ORM (Data Storage):** 
  * **SQLite:** A highly portable local database perfect for MVP development.
  * **Prisma ORM:** Provides type-safe database querying, ensuring our backend code perfectly matches our database tables.
* **Security & Auth:** 
  * **JSON Web Tokens (JWT):** For stateless, secure session management.
  * **bcrypt:** For cryptographic password hashing (salting and hashing).
* **AI & External Integrations:** 
  * **Anthropic AI SDK:** Powers the core Persona Engine, handling the natural language processing and grading logic.

---

## Slide 8: Diagrams
*(Note: As requested, the actual diagrams are omitted. However, you can mention to your faculty that you are utilizing a **Client-Server Architecture Diagram** showing the React frontend communicating via REST APIs to the Node.js backend, which connects to the SQLite database and external AI models).*

---

## Slide 9: Functional Requirements
* **FR1 (Identity Management):** The system must allow users to register securely, log in, and manage their profile using an email and password.
* **FR2 (Session Configuration):** Users must be able to initiate a new practice session by selecting a specific Goal, Context, and AI Persona from the database.
* **FR3 (Audio Capture):** The application must capture the user's voice via the browser's microphone API and convert it to text using a transcription service.
* **FR4 (AI Evaluation):** The system must send the transcribed text to the AI model and return a structured JSON response containing a score, strengths, and weaknesses based on the chosen persona.
* **FR5 (Dashboard & History):** The system must display a dashboard containing the user's historical performance, calculated average scores, and saved session transcripts.

---

## Slide 10: Non-Functional Requirements
* **NFR1 (Security):** Passwords must never be stored in plain text; they must be hashed using cryptographic algorithms. API endpoints must be protected against unauthorized access.
* **NFR2 (Performance):** The web interface must load quickly, and standard API responses (excluding AI processing time) should be returned in under 500ms.
* **NFR3 (Maintainability):** The codebase must utilize strict TypeScript typing and an "Atomic Design" methodology for UI components to ensure code is easily readable and reusable.
* **NFR4 (Responsiveness):** The application design must be mobile-friendly and adapt to different screen sizes seamlessly using modern CSS flexbox layouts.

---

## Slide 11: Prototype Demonstration (Progress Completed So Far)
*(Speaker Notes: Talk through the exact progress we have made! Use these points to impress the faculty with technical depth.)*

* **Architecture & Full-Stack Foundations:** We have successfully established the foundational architecture, linking our React frontend to our Express backend API.
* **Atomic Component Library Built:** Instead of using basic templates, we built a proprietary "Design System". We created custom, reusable components (Buttons, Cards, Input Fields) featuring a modern "Glassmorphism" dark-mode aesthetic.
* **Database Migrated & Integrated:** We successfully configured a local SQLite database using Prisma ORM. We wrote a seeding script to populate the database with our core catalog data (Contexts, Goals, and Personas).
* **Authentication Completed (Live Demo):** We have successfully built the complete Authentication Flow from scratch. 
  * The backend securely salts and hashes passwords using bcrypt.
  * Users are successfully registered to the database.
  * The server generates JWT security tokens to keep users logged in securely.
  * The frontend elegantly handles errors (e.g., wrong passwords) using custom Toast notifications without crashing.
