from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, Response
from sqlalchemy.orm import Session
import os
import shutil

from backend.schemas.loan_schemas import LoanApplicationSchema, PredictionResponse
from backend.services.prediction_service import PredictionService
from backend.services.document_extraction import DocumentExtractionService
from backend.services.explainability_service import ExplainabilityService
from backend.services.report_service import ReportService
from backend.database.db import engine, get_db
from backend.database.models import Base, ApplicationRecord, DocumentRecord

# Initialize DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="CREDENCE — AI-Powered Credit Risk Intelligence Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Services
MODEL_PATH = "backend/models/credit_risk_model.pkl"
THRESHOLD_PATH = "backend/models/best_threshold.pkl"

pred_service = PredictionService(MODEL_PATH, THRESHOLD_PATH)
doc_service = DocumentExtractionService()
explain_service = ExplainabilityService(pred_service.model)
report_service = ReportService()

@app.post('/predict', response_model=PredictionResponse)
def predict(data: LoanApplicationSchema, db: Session = Depends(get_db)):
    input_dict = data.dict()
    probability, prediction = pred_service.predict(input_dict)
    
    # Generate explanation
    explanation = explain_service.explain_prediction(input_dict)

    result = {
        "default_probability": probability,
        "default_prediction": prediction,
        "threshold": pred_service.threshold,
        "Result": "High Risk" if prediction == 1 else "Low Risk",
        "explanation": explanation
    }

    # Save to DB
    record = ApplicationRecord(
        applicant_name=f"Applicant (Age {data.person_age})",
        application_data=input_dict,
        prediction_result=result
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    result["application_id"] = record.id
    return result

@app.post('/documents/upload')
async def upload_document(file: UploadFile = File(...)):
    upload_dir = "backend/uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Extract financials
    if file.filename.endswith(".pdf"):
        extracted = doc_service.extract_from_pdf(file_path)
    elif file.filename.endswith(".csv"):
        extracted = doc_service.extract_from_csv(file_path)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format")

    return {
        "filename": file.filename,
        "extracted_financials": extracted,
        "status": "success"
    }

@app.get('/applications')
def get_applications(db: Session = Depends(get_db)):
    records = db.query(ApplicationRecord).all()
    return records

@app.get('/model/info')
def get_model_info():
    return pred_service.get_model_info()

@app.post('/reports/generate')
def generate_report(data: LoanApplicationSchema):
    input_dict = data.dict()
    probability, prediction = pred_service.predict(input_dict)
    res = {
        "default_probability": probability,
        "default_prediction": prediction,
        "threshold": pred_service.threshold,
        "Result": "High Risk" if prediction == 1 else "Low Risk"
    }
    pdf_bytes = report_service.generate_pdf_report(input_dict, res)
    return Response(content=pdf_bytes, media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=credit_report.pdf"})

# SPA fallback so refreshing /app/* routes serves index.html
if os.path.exists("static"):
    @app.get("/app")
    @app.get("/app/{full_path:path}")
    def serve_spa(full_path: str = ""):
        index_path = os.path.join("static", "index.html")
        if os.path.exists(index_path):
            return FileResponse(index_path)
        raise HTTPException(status_code=404, detail="Frontend build not found")

    app.mount("/", StaticFiles(directory="static", html=True), name="static")
