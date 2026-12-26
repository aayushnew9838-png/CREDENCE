# CREDENCE — AI-Powered Credit Risk Intelligence Platform

A premium, full-stack credit underwriting and risk assessment platform built with FastAPI, Python, React, TypeScript, and Tailwind CSS. Designed for financial institutions, investors, and technical recruiters to demonstrate end-to-end ML-powered credit intelligence.

> **Model-based decision-support tool, not a legally compliant automated lending decision system.** All predictions are estimates subject to human review.

## 🏗️ Architecture

```
credit new/
├── backend/                    # FastAPI ML backend
│   ├── main.py                 # Application entry point & API routes
│   ├── models/                 # Trained ML artifacts
│   │   ├── credit_risk_model.pkl
│   │   └── best_threshold.pkl
│   ├── services/               # Business logic services
│   │   ├── prediction_service.py      # Model loading & prediction
│   │   ├── document_extraction.py     # PDF/CSV extraction
│   │   ├── explainability_service.py  # SHAP / feature importance
│   │   └── report_service.py          # PDF report generation
│   ├── schemas/                # Pydantic data models
│   │   └── loan_schemas.py
│   ├── database/               # SQLAlchemy models & session
│   │   ├── models.py
│   │   └── db.py
│   └── uploads/                # User-uploaded documents (private)
├── frontend/                   # React + TypeScript + Vite
│   └── credence/
│       ├── src/
│       │   ├── components/ui/     # Reusable UI primitives
│       │   ├── layouts/           # Main app layout
│       │   ├── pages/             # 10 application pages
│       │   ├── services/          # API service layer
│       │   ├── types/             # TypeScript interfaces
│       │   └── utils/             # Helper functions
│       └── ...
├── credit_risk_dataset.csv     # Training dataset
├── Credit_Risk (2).ipynb       # Model training notebook
└── README.md
```

## 🚀 Tech Stack

**Backend**
- Python 3.13
- FastAPI — async web framework
- Pydantic — data validation
- Joblib — model serialization
- Pandas — data manipulation
- Scikit-learn — ML pipeline (RandomForest + ColumnTransformer)
- SHAP — explainable AI
- pdfplumber / PyMuPDF — PDF text extraction
- ReportLab — PDF report generation
- SQLAlchemy + SQLite — application persistence
- Uvicorn — ASGI server

**Frontend**
- React 18 + TypeScript
- Vite — build tool
- Tailwind CSS — styling
- Framer Motion — animations
- Recharts — data visualization
- Lucide React — icons
- React Router — multi-page navigation
- Axios — HTTP client

## 📋 Model Details

The backend loads a trained `RandomForestClassifier` pipeline:

| Component | Details |
|-----------|---------|
| Model Type | RandomForestClassifier |
| Preprocessing | StandardScaler (numeric) + OneHotEncoder (categorical) |
| Classification Threshold | 0.35 |
| Features | 11 input features |

### Input Features
1. `person_age` (int)
2. `person_income` (float)
3. `person_home_ownership` (str: MORTGAGE/OTHER/OWN/RENT)
4. `person_emp_length` (float)
5. `loan_intent` (str: PERSONAL/EDUCATION/MEDICAL/VENTURE/HOMEIMPROVEMENT/DEBTCONSOLIDATION)
6. `loan_grade` (str: A–G)
7. `loan_amnt` (float)
8. `loan_int_rate` (float)
9. `loan_percent_income` (float, auto-calculated)
10. `cb_person_default_on_file` (str: Y/N)
11. `cb_person_cred_hist_length` (int)

### Output
```json
{
  "default_probability": 0.0,
  "default_prediction": 0,
  "threshold": 0.35,
  "Result": "Low Risk"
}
```

## 📦 Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd "c:\project\credit new"

# Create virtual environment (recommended)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies (already installed in this environment)
pip install fastapi uvicorn pandas joblib scikit-learn shap pdfplumber pymupdf python-multipart reportlab openpyxl sqlalchemy alembic

# Start the backend
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at `http://localhost:8000`
API docs at `http://localhost:8000/docs`

### Frontend Setup

```bash
cd "c:\project\credit new/frontend/credence"

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at `http://localhost:5173`

## 📚 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/predict` | POST | Credit risk prediction |
| `/documents/upload` | POST | Upload bank statement (PDF/CSV) |
| `/applications` | GET | List all applications |
| `/model/info` | GET | Model metadata |
| `/reports/generate` | POST | Generate PDF report |

## 🎯 Pages

1. **Landing Page** — Cinematic hero, features, CTA
2. **Dashboard** — Portfolio metrics, charts, recent applications
3. **New Assessment** — 6-step loan application wizard
4. **Credit Result** — Animated probability gauge, risk classification
5. **Explainable AI** — Feature contributions, risk factors
6. **Document Intelligence** — Statement upload, extraction, transactions
7. **Application Portfolio** — Application management, search, filter
8. **Risk Analytics** — Portfolio distributions, trends
9. **Model Insights** — Model transparency, feature details
10. **Reports** — PDF report generation

## 🔐 Security & Privacy

- Uploaded financial documents stored in private `backend/uploads/` directory
- Model files and secrets not exposed through static routes
- CORS configured only where required
- No sensitive financial data logged

## ⚠️ Limitations

- Document extraction uses regex-based parsing; accuracy varies by statement format
- OCR for scanned PDFs is available as a fallback when dependencies are present
- SHAP explainability uses feature importance weights; for full SHAP values, background training data is required
- Demo data is used for dashboard/analytics when no real history exists
- This is a decision-support tool, not an automated lending decision system

## 📄 License

MIT License — Built for portfolio demonstration.
