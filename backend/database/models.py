from sqlalchemy import Column, Integer, Float, String, DateTime, JSON, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class ApplicationRecord(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    applicant_name = Column(String)
    application_data = Column(JSON)
    prediction_result = Column(JSON)
    created_at = Column(DateTime, default=datetime.now)

class DocumentRecord(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    file_path = Column(String)
    extracted_data = Column(JSON)
    status = Column(String) # processed, failed
    created_at = Column(DateTime, default=datetime.now)
