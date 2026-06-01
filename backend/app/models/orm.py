"""SQLAlchemy ORM models (User, Analysis)."""

from datetime import datetime

from sqlalchemy import JSON, Column, DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    analyses = relationship("Analysis", back_populates="user")


class Analysis(Base):
    """One row = one multimodal analysis submitted by a user."""

    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    image_path = Column(String(500), nullable=False)
    gradcam_path = Column(String(500), nullable=True)

    predicted_class = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=False)
    all_probs = Column(JSON, nullable=True)

    patient_age = Column(Integer, nullable=True)
    patient_sex = Column(Enum("male", "female", "other", name="sex_enum"), nullable=True)
    lesion_localization = Column(String(100), nullable=True)
    clinical_notes = Column(Text, nullable=True)

    pdf_report_path = Column(String(500), nullable=True)
    lesion_id = Column(String(100), nullable=True, index=True)
    doctor_feedback = Column(Enum("confirmed", "corrected", name="feedback_enum"), nullable=True)
    doctor_true_label = Column(String(100), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="analyses")
