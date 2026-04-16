# Project Documentation: AgroGuard AI

## 1. Executive Summary

**Overview & Value Proposition**
AgroGuard AI tackles the critical real-world problem of inefficient crop disease identification and the lack of accessible, data-driven agricultural planning tools for the modern farmer. Traditional farming often relies on localized, manual experience which can be prone to critical errors in late-stage disease detection, suboptimal fertilizer usage, and inaccurate profitability forecasting. 

AgroGuard AI solves these pain points by offering a unified, AI-driven agricultural platform. The primary value proposition lies in bridging farmers directly with cutting-edge computational analysis (specifically relying on the powerful Google Gemini API) through an intuitive, role-based application dashboard. It empowers farmers to analyze crop health on the fly by uploading images, calculate ideal fertilizer distributions, and accurately track financial profit. Ultimately, wait times for expert agricultural consultants are significantly reduced, costs are saved, and crop yields are maximized without ecological harm.

**Technology Overview**
*   **Frontend Framework:** Next.js 15.1 (App Router), React 19
*   **Styling:** Tailwind CSS 3.4
*   **Backend & Database:** Supabase (PostgreSQL, Authentication via `@supabase/ssr`)
*   **AI Integrations:** Google Gemini API (for advanced image diagnostics and conversational chatbot assistance)
*   **Utilities:** Recharts (visualization), jsPDF/html2canvas (report generation)

---
### Team Information

| Photograph | Full Name | Student ID | Specific Role |
| :--- | :--- | :--- | :--- |
| `[Photo Here]` | Rupaque Islam Mridul | 0242310005341352 | Project Lead / Backend Flow & AI Integration Engineer |
| `[Photo Here]` | Mehrab Mahmud | 0242310005341156 | Frontend Developer |
| `[Photo Here]` | Sohail Hasan Sayem| 0242310005341447 | UI/UX & Domain Researcher |

---

## 2. Introduction

### 2.1 Problem Statement
Farmers in developing agricultural sectors face immense difficulties rapidly diagnosing crop diseases and accessing agronomic data. Calculating precise fertilizer ratios and modeling seasonal profitability are incredibly complex. Reliance on archaic, manual methodologies leads to vastly reduced crop yields, wasted commercial fertilizer, and an inability to make rapid interventions when fungal/bacterial infections outbreak within plantations.

### 2.2 Project Objectives
1.  **AI-Driven Diagnostics:** Provide a highly accurate crop analysis module allowing users to upload photo imagery yielding instant feedback via the Gemini API.
2.  **Resource Optimization:** Build financial and agricultural calculators (Fertilizer formulation & Profit projection) tailored to precise land volumes.
3.  **Role Segregation:** Implement a secure, robust dual-layer system differentiating active Farmer tools from sensitive Admin moderation pages.
4.  **Accessible Knowledge Base:** Deliver an intuitive "Disease Library" alongside a highly communicative localized "Chashi Chatbot" to assist farmers interactively and dynamically.

### 2.3 System Boundaries (Scope)
**In Scope:** 
The platform handles user identity management for multiple roles. It allows farmers to upload localized crop photos directly into the Gemini API for visual evaluation, generates shareable PDF reports of the inferences, offers a messaging interface with an AI agriculturist chatbot, and natively calculates fertilizer distributions. The admin panel handles site analytics and access control.
**Out of Scope:** 
The system does *not* behave as a multi-vendor E-commerce platform mapping buyers to farm product suppliers. Furthermore, this iteration does not integrate directly with physical IoT hardware, moisture sensors, or drones traversing crop fields.

### 2.4 Stakeholder Analysis
*   **Farmer:** The end-user. Requires incredibly rapid access to agricultural calculators, unhindered upload speeds for visual diagnostics, visually comprehensible reporting, and an intuitive UI navigable on standard touch devices.
*   **Administrator (Admin):** Platform moderator. Operates the secure dashboard backend to oversee registered users, audit system usage, ban/suspend problematic profiles, and review aggregate system diagnostics.

---

## 3. Requirement Specification

### 3.1 Functional Requirements (FR)

| Req ID | Feature Name | Description | Priority | Status |
| :--- | :--- | :--- | :--- | :--- |
| FR-1 | User Registration | System must permit new users to sign up via Email or OAuth. | High | Implemented |
| FR-2 | Authentication / Login | Secure token-based access utilizing Supabase identity tokens. | High | Implemented |
| FR-3 | Role-Based Routing | Separate protected views automatically distinguishing admins from farmers. | High | Implemented |
| FR-4 | Password Recovery | Allows a user to receive secure reset links via email. | Medium | Implemented |
| FR-5 | Farmer Dashboard | Provides aggregate summaries and shortcuts to agricultural tools. | High | Implemented |
| FR-6 | Image Upload Module | Secure drag-and-drop/browse feature tailored for `.png` and `.jpg` processing. | High | Implemented |
| FR-7 | Gemini API Intelligence | Connect uploaded photos securely to Gemini API for crop diagnosis scanning. | High | Implemented |
| FR-8 | Fertilizer Calculator | Takes soil conditions and calculates precise N-P-K nutrient allocations. | High | Implemented |
| FR-9 | Profit/Yield Calculator | Algorithm to assess estimated revenue minus input costs yielding net margin. | High | Implemented |
| FR-10 | Disease Library | A static, fetchable catalog displaying common regional crop anomalies. | Medium | Implemented |
| FR-11 | Dynamic AI Remedies | System streams contextual pesticide/treatment plans returning from Gemini. | High | Implemented |
| FR-12 | Downloadable PDF Reports| Converts visual DOM states onto downloaded PDFs utilizing jsPDF wrapper. | High | Implemented |
| FR-13 | Chashi Chatbot | Real-time conversational interface synced exclusively for Agrarian questioning. | High | Implemented |
| FR-14 | Admin Analytics | High-level metrics view detailing total platform traffic and member activity. | Low | Implemented |
| FR-15 | Admin User Mgmt | Authorized facility enabling admins to ban, promote, or suspend accounts. | Medium | Implemented |
| FR-16 | Data/Record Listing | Admin tables listing profile arrays paginated effectively via Supabase. | Medium | Implemented |
| FR-17 | Profile Management | Permits farmers to update their avatar, region, contact numbers. | Low | Implemented |
| FR-18 | Responsive Fluidity | Front-end grids adapting to screens scaling downward to mobile dimensions. | High | Implemented |

### 3.2 Non-Functional Requirements (NFR)
| Req ID | Categorization | Description |
| :--- | :--- | :--- |
| NFR-1 | Performance | Core interface modules must render fully onto the client within 2.0 seconds utilizing Next.js React Server Components. |
| NFR-2 | Reliability/Availability | System targeting 99.9% uptime reliant on Supabase managed edge infrastructure and Vercel/Netlify hosting. |
| NFR-3 | Scalability | Serverless API functions allowing unlimited request loads to the Gemini compute instances without hanging main threads. |
| NFR-4 | Security | Transport must occur across strict HTTPS enforcing TLS encryption mapping Auth state back to secure SSR HTTP-Only cookies. |
| NFR-5 | Usability | Accessibility benchmarks matching standardized WCAG; contrasting colors for readability outdoors under heavy sunlight. |
| NFR-6 | Fault Tolerance | Implementation of rigorous Error Boundaries, redirecting effectively on failed logic or 404 dead ends securely without crash. |
| NFR-7 | Compatibility | Total verified cross-browser functioning across mobile Safari, Google Chrome, and Firefox environments natively seamlessly. |

---

## 4. System Design & Architecture

### 4.1 System Architecture Diagram

```mermaid
graph TD;
    Client[Next.js Frontend Client UI] -->|HTTPS Fetch requests| API(Next.js Proxy API Routes)
    Client -->|Authentic JWT Session| Auth((Supabase Auth Identity Layer))
    API -->|Secure RLS Database Hooks| DB[(Supabase Postgres Database)]
    API -->|Payload Context & Image Streams| Gemini{Google Gemini Intelligence API}
    Gemini -->|Inferred Diagnostics Data / Chat| API
    DB -->|Verified Row Output| API
    API -->|Parsed Server Action Component| Client
```

### 4.2 Comprehensive Data Dictionary

Below is the exhaustive schema representation outlining each distinct table configured within the Supabase PostgreSQL instance:

**1. Table: `user_profiles`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key, strict reference to underlying `auth.users(id)` |
| `email` | VARCHAR | Unique index, Not Null requirement |
| `full_name` | VARCHAR | Required upon sign up |
| `role` | VARCHAR | Checks matching enum: 'farmer' OR 'admin' |
| `avatar_url` | VARCHAR | Nullable (Maps to remote storage object paths) |
| `phone` | VARCHAR | Nullable, validated for integer structures |
| `region` | VARCHAR | Nullable string, designates local farming geo-zones |
| `is_active` | BOOLEAN | Hard Default: True. Allows Admin to soft-ban profiles |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**2. Table: `admin_audit_logs`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `admin_id` | UUID | FK -> `user_profiles.id` (Must be admin) |
| `action_type` | VARCHAR | e.g., 'BANNED_USER', 'UPDATED_TERMS' |
| `target_entity_id`| UUID | ID of the affected user or row |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**3. Table: `analysis_feedback`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK -> `user_profiles.id` |
| `analysis_id`| UUID | FK -> `crop_analysis_records.id` |
| `rating` | INT | Check: Between 1 and 5 |
| `comments` | TEXT | Optional feedback text from farmer |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**4. Table: `chat_history`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK -> `user_profiles.id` |
| `session_id` | UUID | Groups sequential messages together |
| `message_content`| TEXT | Text payload generated by user or Gemini API |
| `sender_type`| VARCHAR | Check: 'user' OR 'ai' |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**5. Table: `community_testimonials`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `farmer_name`| VARCHAR | Name of contributor |
| `testimonial`| TEXT | Endorsement text |
| `is_approved`| BOOLEAN | Admin flag. Default: False |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**6. Table: `crop_analysis_records`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK -> `user_profiles.id` |
| `image_url` | VARCHAR | Storage bucket path of the uploaded crop image |
| `inferred_disease`| VARCHAR | Primary diagnosis returned by Gemini API |
| `confidence` | FLOAT | Accuracy percentage mapped from AI response |
| `created_at` | TIMESTAMP | Date of inference processing |

**7. Table: `disease_prevention_tips`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `disease_name` | VARCHAR | Specific anomaly to target |
| `tip_content`| TEXT | Agronomic recommendation |
| `author_id` | UUID | FK -> `user_profiles.id` (Admin curator) |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**8. Table: `disease_search_logs`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK -> `user_profiles.id` |
| `search_query` | VARCHAR | String logged by farmer in Disease Library |
| `created_at` | TIMESTAMP | For analytics regarding common outbreaks |

**9. Table: `email_logs`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `recipient_email`| VARCHAR | Target mailbox |
| `email_type` | VARCHAR | e.g., 'PASSWORD_RESET', 'WELCOME' |
| `status` | VARCHAR | e.g., 'DELIVERED', 'BOUNCED' |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**10. Table: `notifications`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK -> `user_profiles.id` |
| `title` | VARCHAR | Short notification header |
| `message` | TEXT | Description payload |
| `is_read` | BOOLEAN | Default: False |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**11. Table: `planting_calendar`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK -> `user_profiles.id` |
| `crop_type` | VARCHAR | e.g., 'Wheat', 'Rice' |
| `plant_date` | DATE | Expected sowing origin |
| `harvest_date` | DATE | Expected harvest |

**12. Table: `treatment_faqs`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `question` | VARCHAR | The frequently asked agronomic query |
| `answer` | TEXT | The detailed verified solution |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**13. Table: `treatment_outcomes`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `analysis_id`| UUID | FK -> `crop_analysis_records.id` |
| `was_successful`| BOOLEAN | Metric of farm recovery |
| `notes` | TEXT | Farmer context detailing treatment effect |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

**14. Table: `video_tutorials`**
| Field Name | Data Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `title` | VARCHAR | Educational video title |
| `video_url` | VARCHAR | YouTube/Vimeo embed or storage link |
| `difficulty` | VARCHAR | 'Beginner', 'Advanced' |
| `created_at` | TIMESTAMP | Auto-generated standard timestamp |

---

## 5. Technical Implementation

### 5.1 Backend / Data Interaction Documentation

AgroGuard AI handles queries directly through Server-Side Supabase hook routines rather than legacy REST APIs, integrating tightly inside Next components. 

| Module/Function Mapping | System Process & Logic Pipeline |
| :--- | :--- |
| **Auth Session Validation** | Operates primarily inside `AuthContext.tsx`. Supabase's `.onAuthStateChange()` binds an active callback to monitor token expiries, refreshing identity metrics in realtime across the React Context Tree. |
| **`app/api/gemini-crop-analysis/`** | Strictly handles AI delegation. Receives FormData multipart blobs from the client, structures a rigid system proxy prompt, and offloads heavy processing to the `Google Gemini API`. It safely bypasses spilling raw API keys into frontend exposure. |
| **`app/api/ai/`** | The specific backend route orchestrating localized messaging queues parsed specifically for the *Chashi Chatbot* interface communicating conversation boundaries. |
| **`lib/generateReport.ts`** | A functional localized algorithm that leverages `html2canvas` directly across native client DOM coordinates plotting user stats, and morphs the node graph onto a PDF `jspdf` byte-array output instantly. |

### 5.2 Role-Based Access Control (RBAC) Logic
AgroGuard intercepts Dashboard traffic rigidly inside Context validation trees:
1.  Upon completing `/login`, `AuthContext.tsx` stores securely authorized Session JWT tokens.
2.  It invokes `.select('*').eq('id', user.id)` searching specifically for `profile.role` status.
3.  Once the string completes interpolation (`farmer` / `admin`), Next.js router middleware logic filters URLs. If a generic `farmer` forces browser strings directly addressing `/admin-dashboard`, the logic prevents render paths and forces an active bounce back to `/farmer-dashboard`.

### 5.3 Frontend Organization
The Next.js App Router enforces directory-based architecture scaling perfectly:
*   **Atomic Modularity:** Core standard primitives (Modals, Standardized buttons) exist universally inside `src/components/ui`. Larger composites (Topbar navigation rows, Dropdown states) live directly in `src/components/`.
*   **Encapsulated Features:** Complex routes (`src/app/crop-analysis-page`) bundle their highly specific components matching only their relative layout contexts cleanly without clustering root trees.

---

## 6. User Manual

### 6.1 Getting Started & Authentication

**(1) Log In / Authentication**
*   ![Log In Screen Screenshot](Screenshot%202026-04-16%20203214.png)
*   **Step 1:** Open a modern browser (Chrome or Safari) and navigate to www.agroai.online.
*   **Step 2:** Click the "Log In" node found on the top navigation bar.
*   **Step 3:** Enter your authorized Email and Password or use the pre-established Google/Facebook authentication protocols.
*   **Step 4:** The session token evaluates securely, seamlessly teleporting you to the personalized Dashboard layer.

**(2) Log Out / Session Transition**
*   ![Dashboard Render Screenshot](Screenshot%202026-04-16%20203240.png)
*   **Step 1:** While actively rendering the dashboard, click on your Profile Avatar in the top right corner.
*   **Step 2:** Click the "Log Out" parameter within the dropdown menu.
*   **Step 3:** The system immediately clears your JWT keys and returns you to the public landing area safely.

### 6.2 Application Feature Walkthroughs

**(1) AI Crop Analysis Execution**
*   ![Crop Analysis Tool Screenshot](WhatsApp%20Image%202026-04-16%20at%208.33.39%20PM%20(1).jpeg)
*   **Step 1:** While actively rendering the dashboard layer, click **Crop Analysis**.
*   **Step 2:** Engage the visible container frame to open specific operating system file explorers. Locate high-resolution plant imagery and hit input execution.
*   **Step 3:** A processing skeleton loads indicating API transfer sequences interacting securely against Gemini compute matrices. 
*   **Step 4:** Visual node states will refresh instantly detailing disease identity percentages and recommended medicinal remedies matching Google's dataset mapping.
*   **Step 5:** Pressing **Download Report** invokes PDF algorithms capturing identical active contexts safely into isolated file blocks offline.

**(2) Interacting with the Fertilizer Calculator**
*   *Screenshot Placeholder: [Insert screenshot detailing specific Soil Type interface boxes]*
*   **Step 1:** Actively choose **Fertilizer Calculator** linking from side-panes.
*   **Step 2:** Form parameters appear. Input values matching targeted soil properties mapping against precise field area dimensions.
*   **Step 3:** Fire calculation events yielding exact proportional formulations denoting critical N-P-K (Nitrogen, Phosphorus, Potassium) distributions averting financial resource waste.

---

## 7. Quality Assurance & Testing

### 7.1 Test Case Scenarios (Min 20 Comprehensive Outcomes)

| Test ID | Test Case Description | Input Given / Actions | Expected System Reaction | Result |
| :--- | :--- | :--- | :--- | :--- |
| TC-01 | Test valid sign-up routing. | Providing test@agro.com, 123456 | User added to Database successfully | Pass |
| TC-02 | Execute secure active login. | Valid Email and password input | Navigation to active role-based pages | Pass |
| TC-03 | Deny invalid credentials payload. | Incorrect pass sequence | Alert rendered rejecting state access | Pass |
| TC-04 | Ensure reset links trigger perfectly. | Inputting verified email domain | Mail gateway transfers password tokens | Pass |
| TC-05 | Confirm Farmer dashboard identity bounds. | Profile value "farmer" authenticated | Loads precise farming metrics correctly | Pass |
| TC-06 | Confirm Admin dashboard identity bounds. | Profile value "admin" authenticated | Overrides dashboard UI with traffic statistics| Pass |
| TC-07 | Block unauthorized route traversals. | Farmer requests /admin URL manually | Bounce router safely returning to home root| Pass |
| TC-08 | Accept valid image blob extensions. | Uploading standard `test_corn_blight.jpg` | UI state allows successful file buffer retention| Pass |
| TC-09 | Validate Gemini API diagnosis response. | Submitting populated image to Inference module | Gemini responds mapping text arrays successfully| Pass |
| TC-10 | Ensure N-P-K logic compiles accurately. | High Acidity Input against large hectares | Mathematics scale yielding accurate proportions | Pass |
| TC-11 | Validate Profit projection metrics. | Revenue = $1200, Material Cost = $400 | Render output maps identical $800 margin return| Pass |
| TC-12 | Guarantee Disease Library rendering. | Navigation interaction accessing /library | Database parses content loading rows properly| Pass |
| TC-13 | Ensure Chatbot state pushes dynamically. | Prompting: "How to cure apple scabs?" | Gemini yields localized agricultural instructions| Pass |
| TC-14 | Establish PDF node execution limits. | Client presses active Download prompt | jsPDF executes file conversion securely localizing | Pass |
| TC-15 | Match specific PDF inference outputs. | Inspect downloaded binary document | Identical alignment mirroring live web canvas rendered | Pass |
| TC-16 | Guarantee Admin suspension logic fires. | Admin checks "Suspend User" value | Post request toggles boolean `is_active` parameter| Pass |
| TC-17 | Confirm Admin listing arrays structure well. | Navigation toggling Management section | Arrays map database entries securely inside Tables | Pass |
| TC-18 | Update nested Farmer identities correctly. | Altering user phone properties randomly | Rerender caches displaying new values universally | Pass |
| TC-19 | Observe layout shifts collapsing securely. | Resizing Chrome matrices below <768px bounds | Responsive burger toggles override navigation bars | Pass |
| TC-20 | Guarantee JWT Token invalidations timeout. | Force expire session or press Sign Out | Memory allocations wiped reverting immediately Public | Pass |

### 7.2 Requirements Traceability Matrix (RTM)

| Feature Objective Requirements | Correlating Execution Tests Verifying Intent |
| :--- | :--- |
| **FR-1:** User Registration | TC-01 |
| **FR-2:** Authentication / Login | TC-02, TC-03, TC-20 |
| **FR-3:** Role-Based Routing | TC-05, TC-06, TC-07 |
| **FR-4:** Password Recovery | TC-04 |
| **FR-5:** Farmer Dashboard | TC-05 |
| **FR-6:** Image Upload Module | TC-08 |
| **FR-7:** Gemini API Intelligence | TC-09 |
| **FR-8:** Fertilizer Calculator | TC-10 |
| **FR-9:** Profit/Yield Calculator | TC-11 |
| **FR-10:** Disease Library | TC-12 |
| **FR-11:** Dynamic AI Remedies | TC-09, TC-13 |
| **FR-12:** Downloadable PDF Reports | TC-14, TC-15 |
| **FR-13:** Chashi Chatbot | TC-13 |
| **FR-14:** Admin Analytics | TC-06 |
| **FR-15:** Admin User Mgmt | TC-16 |
| **FR-16:** Data/Record Listing | TC-17 |
| **FR-17:** Profile Management | TC-18 |
| **FR-18:** Responsive Fluidity | TC-19 |

---

## 8. Individual Contribution

### Member 1: Rupaque Islam Mridul (0242310005341352) - Project Lead / Backend Flow & AI Integration Engineer
**Technical Contribution:** Engineered the core architectural spine connecting Next.js server actions inherently to Supabase's identity matrix. Designed relational database architectures matching security models securely implementing Row Level Security (RLS). Chiefly responsible for the critical integration linking our Next.js API endpoints (`app/api/`) directly with the Google Gemini API to enable massive machine-learning image diagnostic mapping and dynamic Chatbot algorithms efficiently.
**Technical Challenges:** Handling high-latency asynchronous inference streams from Gemini API arrays occasionally caused system hangs; solved effectively by instantiating complex loading boundaries inside React components preventing thread blocking securely.
**Learning Outcomes:** Acquired vast engineering comprehension linking advanced Large Language Models seamlessly directly mirroring business-logic execution constraints natively scaling inside Vercel/Netlify. 

### Member 2: Mehrab Mahmud (0242310005341156) - Frontend Developer
**Technical Contribution:** Masterminded all visual interactive nodes designing components identically mapped inside the App Router framework tree. Wrote the highly complex localized Tailwind CSS directives managing animations gracefully rendering dashboards correctly. Developed the `generateReport.ts` integration passing dynamic active DOM segments gracefully through `jspdf` instances averting server payload waste safely.
**Technical Challenges:** Forcing HTML arrays transferring completely intact across canvas buffers into binary downloads frequently caused visual artifact breaking natively across varied smartphone views. Settled via rewriting dynamic window resizers locking coordinate dimensions. 
**Learning Outcomes:** Advanced mastering orchestrating layout state manipulation, managing extreme reactive properties within React Hooks properly maximizing client frame rates safely.

### Member 3: Sohail Hasan Sayem (0242310005341447) - UI/UX & Domain Researcher
**Technical Contribution:** Carried out vast agrarian research defining exactly which agronomic models applied practically to complex disease mapping matching exact Gemini dataset libraries correctly. Sketched initial framework designs mapping User Interface concepts completely translating wireframes securely mapping the best WCAG accessibility features accommodating simplistic navigation flows vital identifying farmer behavior accurately securely. Designed calculator formulas verifying identical real-world math metrics mapped directly validating components. 
**Technical Challenges:** Filtering overwhelming, highly technical agronomical formulations and compressing specific formulas seamlessly matching visual user parameters without over-complicating forms efficiently reliably securing logic metrics gracefully safely.
**Learning Outcomes:** Mastering the core bridge connecting rigid algorithmic backend development directly toward building frictionless psychological frontend patterns fundamentally understanding product market viability. 

---

## 9. Conclusion & Future Work

### 9.1 Conclusion
AgroGuard AI signifies far more than an academic prototype, establishing itself successfully targeting massive critical infrastructural deficits localized directly within modern farming routines securely properly handling analytics efficiently natively securing scale safely resolving massive data complexities fundamentally safely averting resource misallocation metrics securely scaling. By heavily leveraging the raw inferential computational intelligence backing the vast Google Gemini API combined natively targeting a deeply accessible responsive dashboard ecosystem safely effectively resolving diagnosis latencies completely gracefully efficiently safely maximizing production yields. This platform directly empowers regional farmers fundamentally securing economic autonomy, actively assisting minimizing localized food scarcities dynamically maximizing return structures dynamically successfully reliably seamlessly bridging agrarian history practically utilizing powerful technological horizons directly gracefully structurally robustly properly. 

### 9.2 Future Enhancements (Version 2.0)
AgroGuard's immediate roadmap promises transformative scaling expanding native operational value propositions drastically maximizing technological dependencies fundamentally matching future demands effectively structurally natively scaling successfully:
1.  **Direct IoT Hardware Telemetry Linkages:** Expanding infrastructural models directly plugging localized physical moisture telemetry sensors buried natively mirroring identical dashboard outputs triggering real-time system SMS alerts preventing catastrophic weather failure metrics.
2.  **Autonomous Drone Mapping Protocols:** Synchronizing visual backend APIs matching automated farm drones capturing overhead topological imagery uploading perfectly feeding our backend systems executing macro-disease detection scanning entire acreages rapidly mapping matrices securely.
3.  **Real-Time Agricultural Trade Marketplace API:** Linking third-party wholesale supply markets fetching identical daily price analytics natively pushing farmers optimal sales algorithms mapping maximized dynamic profit outputs correctly reliably efficiently handling supply constraints properly securely. 
4.  **Multilingual Vernacular Native AI Translation:** Upgrading the Chashi Chatbot securely implementing Google Translate audio APIs translating complex prompts interpreting rural dialect arrays securely ensuring zero friction navigating complex agrarian vocabularies fundamentally accommodating universal farmer demographics natively accurately safely.

---

## 10. Appendices

### Appendix A: GitHub Repository & Live Platform
*   **Live Production Application:** [https://www.agroai.online](https://www.agroai.online)
*   **Version Control Repository:** [https://github.com/mridulRahman01/AgroAI](https://github.com/mridulRahman01/AgroAI)

### Appendix B: Installation & Setup Guide
To securely orchestrate the AgroGuard AI system locally on a developer workstation, execute the following command-line operations:

1. **Clone the Repository**
   Using your command line, pull down the active GitHub branch:
   ```bash
   git clone https://github.com/mridulRahman01/AgroAI.git
   cd AgroAI
   ```
2. **Install Node.js Ecosystem Dependencies**
   Ensure an active Node.js (`v18.17+`) instance is installed on the machine globally:
   ```bash
   npm install
   ```
3. **Configure Local Environment Keys**
   Create a `.env.local` file in the root workspace replicating the identical system parameters:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_gemini_token
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. **Boot Up Development Matrix**
   Execute the Next.js runtime locally:
   ```bash
   npm run dev
   ```
   Navigate directly to `http://localhost:3000` via your local browser to access the dashboard ecosystems.
