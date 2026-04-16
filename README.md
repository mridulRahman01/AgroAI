<div align="center">
  <img src="public/assets/images/app_logo.png" alt="AgroGuard AI Logo" width="150" />
  <h1>🌾 AgroGuard AI</h1>
  <p><strong>Empowering Farmers via Next-Generation AI Diagnostics & Resource Mapping</strong></p>
  <a href="https://www.agroai.online"><strong>🌐 Live Platform: www.agroai.online</strong></a>
</div>
<br/>

![Next.js](https://img.shields.io/badge/Next.js-15.1-black?style=for-the-badge&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-DB_%26_Auth-3ECF8E?style=for-the-badge&logo=supabase)
![Google Gemini](https://img.shields.io/badge/Gemini_API-Vision_%26_Chat-8E75B2?style=for-the-badge&logo=google)

---

## 🎯 Project Overview
AgroGuard AI is a comprehensive, dual-role (Farmer/Admin) unified web application. Traditional agriculture often suffers from localized bottlenecks: delayed crop disease diagnosis, imprecise fertilizer applications, and inaccessible profitability insights. 

By leveraging the direct infrastructural power of the **Google Gemini Intelligence API**, this platform acts as an automated agricultural analyst. Farmers upload plant imagery to generate instant disease identification reports, chat directly with a localized native AI *Chashi chatbot*, and perfectly align farming variables avoiding commercial waste entirely. 

---

## ✨ Core Features
*   📱 **Role-Based Dashboards:** Completely localized routes distinctly splitting Admin metric trackers away from interactive Farmer environments perfectly mapping Supabase Row Level Security (RLS).
*   🔍 **Visual Crop Diagnostics:** Direct image-upload nodes syncing against `Gemini Vision` APIs checking crops for complex maladies and returning highly localized medicine treatments.
*   💾 **Exportable Reports:** On-the-fly binary DOM parsing outputting direct `PDF` diagnostic data files leveraging secure algorithms offline via `jsPDF`.
*   💬 **Chashi Chatbot:** Real-time conversational parameters answering any agrarian questions mapped entirely through advanced Large Language Models.
*   🧮 **Resource Optimizers:** Native interactive Mathematics modules outputting precise N-P-K (Nitrogen, Phosphorous, Potassium) fertilizer spreads mapped specifically to localized terrain areas.

---

## 🚀 Installation & Setup 
To replicate AgroGuard natively on developer workstations:

**1. Clone the Source Repository**
```bash
git clone https://github.com/mridulRahman01/AgroAI.git
cd AgroAI
```

**2. Package Hydration**
*(Node v18.17+ Required)*
```bash
npm install
```

**3. Configure System `.env.local` Context**
Place this file in your root workspace:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_access_token
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**4. Execute Local Core Modules**
```bash
npm run dev
```
Explore the instance safely at [http://localhost:3000](http://localhost:3000)!

---

## 🤝 Project Maintainers
This project was conceptualized and engineered thoroughly by:

| Developer | Responsibility Matrix | ID Number |
| :--- | :--- | :--- |
| **Rupaque Islam Mridul** | Project Lead / Backend Flow & AI Integration Engineer | 0242310005341352 |
| **Mehrab Mahmud** | Frontend Developer / Tailwind Logistics | 0242310005341156 |
| **Sohail Hasan Sayem** | UI/UX Concepts & Core Domain Researcher | 0242310005341447 |

<br/>
<div align="center">
  <i>Built decisively with Next.js 15.1 and actively routed securely via App Router configurations.</i>
</div>
