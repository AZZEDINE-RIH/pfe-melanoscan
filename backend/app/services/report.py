"""
Clinical PDF report generation via ReportLab.
"""

from __future__ import annotations

import io
import os
import uuid
from datetime import datetime

from fastapi.responses import StreamingResponse
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from app.schemas import ReportRequest
from config import CLASS_FULLNAMES, CLINICAL_KNOWLEDGE


def _build_report_story(data: ReportRequest, styles: dict) -> list:
    """Build the ReportLab story (platypus flowables) for a clinical report."""
    style_title = styles["title"]
    style_subtitle = styles["subtitle"]
    style_section = styles["section"]
    style_body = styles["body"]
    style_footer = styles["footer"]

    story = []
    story.append(Paragraph("COMPTE-RENDU D'ANALYSE DERMOSCOPIQUE", style_title))
    story.append(Paragraph(
        "Systeme MelanoScanV12 - Plateforme d'Aide au Diagnostic Multimodal",
        style_subtitle,
    ))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#1e3a5f")))
    story.append(Spacer(1, 0.4 * cm))

    meta_data = [
        ["Date du rapport", datetime.now().strftime("%d/%m/%Y %H:%M")],
        ["Reference dossier", f"MSV12-{datetime.now().strftime('%Y%m%d%H%M%S')}"],
        ["Fichier image", data.image_filename or "N/A"],
    ]
    meta_table = Table(meta_data, colWidths=[5 * cm, 12 * cm])
    meta_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.5),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#1e3a5f")),
        ("TEXTCOLOR", (1, 0), (1, -1), colors.HexColor("#2c3e50")),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 0.4 * cm))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#bdc3c7")))

    story.append(Paragraph("DONNEES CLINIQUES DU PATIENT", style_section))
    patient_data = [
        ["Age", f"{data.age} ans"],
        ["Sexe", data.sex.capitalize()],
        ["Localisation", data.localization.capitalize()],
    ]
    patient_table = Table(patient_data, colWidths=[5 * cm, 12 * cm])
    patient_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f4f6f9")),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#1e3a5f")),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#bdc3c7")),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(patient_table)

    story.append(Paragraph("RESULTAT DU DIAGNOSTIC", style_section))
    urgency_colors = {
        "URGENT": "#c0392b",
        "PRIORITAIRE": "#e67e22",
        "SURVEILLER": "#f39c12",
        "ROUTINE": "#27ae60",
        "OPTIONNEL": "#2980b9",
    }
    info = CLINICAL_KNOWLEDGE.get(data.predicted_class.lower(), {})
    urgency = info.get("urgency", "ROUTINE")
    urgency_color = urgency_colors.get(urgency, "#27ae60")

    diag_data = [
        ["Classe predite", data.predicted_class.upper()],
        ["Diagnostic", CLASS_FULLNAMES.get(data.predicted_class.lower(), data.predicted_class)],
        ["Indice de confiance", f"{data.confidence:.2f} %"],
        ["Niveau de priorite", urgency],
    ]
    diag_table = Table(diag_data, colWidths=[5 * cm, 12 * cm])
    diag_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#1e3a5f")),
        ("TEXTCOLOR", (1, 3), (1, 3), colors.HexColor(urgency_color)),
        ("FONTNAME", (1, 3), (1, 3), "Helvetica-Bold"),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#bdc3c7")),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(diag_table)

    story.append(Paragraph("DISTRIBUTION DES PROBABILITES (7 CLASSES)", style_section))
    sorted_probs = sorted(data.probabilities.items(), key=lambda x: x[1], reverse=True)
    prob_header = [["Classe", "Denomination Complete", "Probabilite (%)"]]
    prob_rows = [
        [lbl.upper(), CLASS_FULLNAMES.get(lbl.lower(), lbl), f"{val * 100:.2f} %"]
        for lbl, val in sorted_probs
    ]
    prob_table = Table(prob_header + prob_rows, colWidths=[2.5 * cm, 10 * cm, 4.5 * cm])
    prob_table_style = [
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e3a5f")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.5),
        ("ALIGN", (2, 0), (2, -1), "RIGHT"),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#bdc3c7")),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ]
    if prob_rows:
        prob_table_style.append(("FONTNAME", (0, 1), (-1, 1), "Helvetica-Bold"))
        prob_table_style.append(("TEXTCOLOR", (0, 1), (-1, 1), colors.HexColor(urgency_color)))
    prob_table.setStyle(TableStyle(prob_table_style))
    story.append(prob_table)

    story.append(Paragraph("CONDUITE A TENIR CLINIQUE", style_section))
    story.append(Paragraph(
        info.get("protocol", "Consulter un dermatologue specialiste."),
        style_body,
    ))

    story.append(Spacer(1, 0.6 * cm))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#bdc3c7")))
    story.append(Spacer(1, 0.3 * cm))
    story.append(Paragraph(
        "AVERTISSEMENT : Ce compte-rendu est genere par un systeme d'aide au diagnostic base sur "
        "l'intelligence artificielle. Il ne se substitue en aucun cas au jugement clinique d'un "
        "medecin dermatologue qualifie.",
        style_footer,
    ))

    story.append(Spacer(1, 1.2 * cm))
    sig_data = [
        ["Signature du Medecin Referent", "Cachet de l'Etablissement"],
        ["\n\n\n________________________", "\n\n\n________________________"],
    ]
    sig_table = Table(sig_data, colWidths=[8.5 * cm, 8.5 * cm])
    sig_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.5),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1e3a5f")),
    ]))
    story.append(sig_table)
    return story


def _report_styles():
    styles = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "ClinicalTitle",
            parent=styles["Title"],
            fontSize=16,
            leading=20,
            textColor=colors.HexColor("#1e3a5f"),
            spaceAfter=4,
            alignment=TA_CENTER,
        ),
        "subtitle": ParagraphStyle(
            "ClinicalSubtitle",
            parent=styles["Normal"],
            fontSize=9,
            textColor=colors.HexColor("#5a7a9a"),
            alignment=TA_CENTER,
            spaceAfter=12,
        ),
        "section": ParagraphStyle(
            "SectionHeader",
            parent=styles["Normal"],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#1e3a5f"),
            fontName="Helvetica-Bold",
            spaceBefore=12,
            spaceAfter=6,
        ),
        "body": ParagraphStyle(
            "BodyText",
            parent=styles["Normal"],
            fontSize=9,
            leading=13,
            textColor=colors.HexColor("#2c3e50"),
        ),
        "footer": ParagraphStyle(
            "Footer",
            parent=styles["Normal"],
            fontSize=8,
            textColor=colors.HexColor("#7f8c8d"),
            alignment=TA_CENTER,
        ),
    }


def build_report_pdf_bytes(data: ReportRequest) -> bytes:
    """Render a clinical PDF report and return raw bytes."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )
    styles = _report_styles()
    story = _build_report_story(data, styles)
    doc.build(story)
    buffer.seek(0)
    return buffer.read()


def save_report_pdf_file(data: ReportRequest, backend_dir: str, reports_rel_dir: str) -> str:
    """
    Generate a PDF report and persist it under uploads/reports/.
    Returns the relative path (forward slashes) stored in Analysis.pdf_report_path.
    """
    pdf_bytes = build_report_pdf_bytes(data)
    abs_dir = os.path.join(backend_dir, reports_rel_dir)
    os.makedirs(abs_dir, exist_ok=True)
    filename = f"rapport_{uuid.uuid4().hex}.pdf"
    abs_path = os.path.join(abs_dir, filename)
    with open(abs_path, "wb") as handle:
        handle.write(pdf_bytes)
    return f"{reports_rel_dir.replace(chr(92), '/')}/{filename}"


def generate_report_pdf(data: ReportRequest) -> StreamingResponse:
    """HTTP handler — stream PDF to client (legacy /api/report)."""
    pdf_bytes = build_report_pdf_bytes(data)
    filename = f"rapport_melanoscan_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
