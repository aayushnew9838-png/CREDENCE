from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class LoanApplicationSchema(BaseModel):
    person_age: int
    person_income: float
    person_home_ownership: str
    person_emp_length: float
    loan_intent: str
    loan_grade: str
    loan_amnt: float
    loan_int_rate: float
    loan_percent_income: float
    cb_person_default_on_file: str
    cb_person_cred_hist_length: int

class PredictionResponse(BaseModel):
    application_id: Optional[int] = None
    default_probability: float
    default_prediction: int
    threshold: float
    Result: str
    explanation: Optional[Dict[str, Any]] = None

class TransactionSchema(BaseModel):
    date: str
    description: str
    amount: float
    type: str  # credit/debit
    category: Optional[str] = None
    confidence: float = 1.0

class ExtractedFinancialsSchema(BaseModel):
    total_credits: float
    total_debits: float
    avg_monthly_income: float
    income_consistency: float
    avg_balance: float
    min_balance: float
    monthly_expenditure: float
    recurring_expenses: List[Dict[str, Any]]
    salary_credits: List[Dict[str, Any]]
    cash_flow_trend: List[Dict[str, Any]]
    transactions: List[TransactionSchema]

class ApplicationRecordSchema(BaseModel):
    id: Optional[int] = None
    applicant_name: str
    application_data: LoanApplicationSchema
    prediction: PredictionResponse
    created_at: datetime = Field(default_factory=datetime.now)
