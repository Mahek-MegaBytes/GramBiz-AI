# GramBiz AI 
### AI-Powered Hyper-Local Business Advisory & Financial Structuring Platform

**Empowering rural and semi-urban entrepreneurs to make informed business decisions.**

GramBiz AI is an AI-driven business advisory platform designed to help rural and semi-urban micro-entrepreneurs evaluate business opportunities, understand local market conditions, and explore suitable financial options under government-supported schemes.

The platform combines hyper-local market research, deterministic financial calculations, and AI-powered business recommendations into one integrated solution.

---

## Problem Statement

**P11 – Rural Business Advisory and Financial Assistance**

Rural entrepreneurs often face difficulties in:
- Identifying viable business opportunities in their locality.
- Understanding nearby competitors and market demand.
- Estimating project costs and financial requirements.
- Understanding loan structures, interest rates, and repayment obligations.
- Accessing reliable business guidance in their preferred language.

GramBiz AI aims to simplify these decisions through an accessible, data-driven advisory platform.

---

## Key Features

### 1. Hyper-Local Market Research
- Discover nearby businesses using Google Places API (New).
- Identify competitors within a selected search radius.
- Display business names, locations, distances, ratings, and available reviews.
- Help entrepreneurs understand the local competitive landscape.

### 2. Smart Financial Engine
- Calculate project financing requirements.
- Evaluate beneficiary contribution and eligible loan amounts.
- Calculate EMI and interest-related estimates.
- Support P11 Micro Finance and Term Loan scheme structures.
- Account for applicable moratorium assumptions and repayment schedules.

### 3. AI-Powered Business Advisory
- Generate structured business feasibility reports using Google Gemini.
- Provide SWOT analysis (Strengths, Weaknesses, Opportunities, Threats).
- Identify potential business opportunities and risks.
- Generate practical business recommendations.
- Support informed business planning.

### 4. AI Conversational Assistant
- Interactive AI assistant powered by Groq.
- Help users understand business and financial concepts.
- Provide conversational guidance.

### 5. Multilingual Support
- English
- Hindi
- Gujarati

### 6. Reports & User Management
- User registration and authentication.
- Save and retrieve business reports.
- Structured business analysis and financial summaries.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| AI Business Advisory | Google Gemini |
| Conversational AI | Groq |
| Market Research | Google Places API (New) |
| Authentication | JWT |
| API Communication | REST API |

---

## System Architecture


                 USER
                   |
                   v
          React + TypeScript
              FRONTEND
                   |
              REST APIs
                   |
                   v
             FastAPI
              BACKEND
                   |
       +-----------+-----------+
       |           |           |
       v           v           v
  Financial    Market       AI Advisory
   Engine     Research       (Gemini)
       |       (Places)          |
       |           |             |
       +-----------+-------------+
                   |
                   v
          Integrated Business
             Advisory Report
                   |
                   v
             USER OUTPUT


---

##  Project Structure


GramBizAI-Integrated/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── engines/
│   │   └── financial_engine.py
│   │
│   ├── research/
│   ├── services/
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── i18n/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   │
│   ├── package.json
│   └── vite.config.ts
│
└── .gitignore


---

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the repository


git clone https://github.com/Mahek-MegaBytes/GramBiz-AI.git
cd GramBiz-AI


### 2. Backend Setup


cd backend

python -m venv .venv


Activate the environment on Windows:

.venv\Scripts\activate


Install dependencies:


pip install -r requirements.txt


Create your environment file:

```bash
copy .env.example .env
```

Configure the required API keys and application settings in `backend/.env`.

### 3. Start the Backend

From the backend directory:


uvicorn app.main:app --reload --host 127.0.0.1 --port 8000


Backend health check:


http://127.0.0.1:8000/health


### 4. Frontend Setup

Open another terminal:


cd frontend
npm install
npm run dev


Open the frontend:


http://localhost:5173


---

## Environment Variables

Configuration of local `backend/.env` file using `backend/.env.example`.

Important configuration includes:

- `JWT_SECRET_KEY`
- `GEMINI_API_KEY`
- `GROQ_API_KEY`
- `GOOGLE_MAPS_API_KEY`
- `DATABASE_URL`
- `FRONTEND_URL`
- `CORS_ORIGINS`


---

## Innovation & Impact

GramBiz AI brings together three important capabilities:

1. **Hyper-local intelligence:** Understand the competitive environment around a proposed business.
2. **Financial intelligence:** Estimate project financing using deterministic calculations and applicable scheme structures.
3. **AI-powered guidance:** Convert market and financial information into understandable business recommendations.

By combining these capabilities, GramBiz AI aims to make business planning more accessible to rural entrepreneurs.

---

## Future Scope

- Integration with additional verified government and market datasets.
- Expanded regional and local-language support.
- Improved demand forecasting and market opportunity detection.
- More business categories and industry-specific recommendations.
- Enhanced financial scenario analysis.

---

## Disclaimer

GramBiz AI provides decision-support information and indicative financial estimates. Actual loan eligibility, interest rates, scheme conditions, and approval are subject to the applicable government scheme rules and lending institution's assessment.

AI-generated recommendations should be independently verified before making business or financial decisions.

---

## Project Information

**Project:** GramBiz AI  
**Problem Statement:** P11  
**Category:** AI / Rural Entrepreneurship / Financial Inclusion  
**Repository:** [GitHub – GramBiz AI](https://github.com/Mahek-MegaBytes/GramBiz-AI)

**Built to empower rural entrepreneurs through AI and accessible business intelligence.** 