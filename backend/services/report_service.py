from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
import io

class ReportService:
    def generate_pdf_report(self, application_data: dict, prediction_result: dict) -> bytes:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()

        story = []

        # Title
        title_style = ParagraphStyle(
            'TitleStyle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#35D5F2'),
            spaceAfter=20
        )
        story.append(Paragraph("CREDENCE Credit Assessment Report", title_style))
        story.append(Spacer(1, 10))

        # Overview Table
        data = [
            ["Applicant Age", str(application_data.get("person_age", "N/A"))],
            ["Annual Income", f"${application_data.get('person_income', 0):,.2f}"],
            ["Loan Amount", f"${application_data.get('loan_amnt', 0):,.2f}"],
            ["Risk Level", prediction_result.get("Result", "N/A")],
            ["Default Probability", f"{prediction_result.get('default_probability', 0)*100:.2f}%"]
        ]

        t = Table(data, colWidths=[200, 200])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#151F30')),
            ('TEXTCOLOR', (0,0), (-1,-1), colors.black),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
            ('GRID', (0,0), (-1,-1), 1, colors.HexColor('#35D5F2'))
        ]))

        story.append(t)
        
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
