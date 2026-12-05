"""Creates the three downloadable PDFs. Edit the text below, then run:  python make_pdfs.py
(needs: pip install reportlab). Output goes to ../frontend/public/downloads/"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

NAVY, CHAR, MUTED, PALE = colors.HexColor("#14284b"), colors.HexColor("#2f3640"), colors.HexColor("#5b7ba6"), colors.HexColor("#eef2f8")
OUT = os.path.join(os.path.dirname(__file__), "..", "frontend", "public", "downloads")
os.makedirs(OUT, exist_ok=True)

TITLE = "PolFacto.ai - Facts Over Narratives"
H1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=22, leading=27, textColor=NAVY, spaceAfter=4)
H2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=14, leading=18, textColor=NAVY, spaceBefore=12, spaceAfter=4)
SUB = ParagraphStyle("sub", fontName="Helvetica", fontSize=11, leading=15, textColor=MUTED, spaceAfter=8)
B = ParagraphStyle("b", fontName="Helvetica", fontSize=10.5, leading=15, textColor=CHAR, spaceAfter=5)
SM = ParagraphStyle("sm", parent=B, fontSize=9, leading=12, textColor=MUTED)
BUL = ParagraphStyle("bul", parent=B, leftIndent=14, bulletIndent=2)

def bullets(items): return [Paragraph(t, BUL, bulletText="-") for t in items]
def footer(c, d):
    c.saveState(); c.setFont("Helvetica", 8); c.setFillColor(MUTED)
    c.drawString(18*mm, 10*mm, TITLE + " | Educational resource. Not an official source.")
    c.drawRightString(A4[0]-18*mm, 10*mm, f"Page {d.page}"); c.restoreState()
def build(name, story):
    SimpleDocTemplate(os.path.join(OUT, name), pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=16*mm, bottomMargin=18*mm,
                      title=name.replace(".pdf", ""), author="PolFacto.ai").build(story, onFirstPage=footer, onLaterPages=footer)

STEPS = [
 ("Identify the claim", "Write down the exact statement, fact, number, law or event the chatbot gave you.",
  ["Which sentence can be checked?", "Is there a number, date, name or law in it?", "Is it a fact, or only an opinion?"]),
 ("Check the source", "Ask where the information came from. Look for official documents, credible reports or primary sources.",
  ["Did the chatbot name a source? Does that source really exist?", "Who published it, and when?"]),
 ("Verify the evidence", "Compare the chatbot's answer with an authentic source. Do not rely on the chatbot's own explanation.",
  ["Open the official source yourself.", "Does it say the same thing, including the numbers and dates?"]),
 ("Cross-check", "Confirm important claims through a second reliable source, especially for politics, elections, laws and public policy.",
  ["Do two reliable sources agree?", "If they differ, which one is newer or more official?"]),
 ("Decide before sharing", "Classify the information, then decide whether it is safe to share.",
  ["Verified, partially verified, inaccurate, outdated, or still uncertain.", "If uncertain, do not share it as fact."]),
]
LABELS = [("Verified", "An authentic source clearly agrees with the claim."), ("Partially verified", "Some of it is correct, but important details are missing or wrong."),
          ("Inaccurate", "An authentic source clearly says something different."), ("Outdated", "It was true earlier, but newer information exists."),
          ("Still uncertain", "You could not find a reliable source either way.")]
SOURCES = [("Constitution and laws", "Pakistan Code (pakistancode.gov.pk); Supreme Court of Pakistan (supremecourt.gov.pk)"),
           ("Parliament", "National Assembly (na.gov.pk); Senate (senate.gov.pk); KP Assembly (pakp.gov.pk)"),
           ("Elections", "Election Commission of Pakistan (ecp.gov.pk)"),
           ("Government", "Government of Pakistan (pakistan.gov.pk); Government of Khyber Pakhtunkhwa (kp.gov.pk)"),
           ("Statistics", "Pakistan Bureau of Statistics (pbs.gov.pk)"),
           ("Fact-checking", "Geo News fact checks; AFP Fact Check (factcheck.afp.com); Reuters Fact Check; Google Fact Check Explorer")]

def checkbox_row(text, w=170*mm):
    t = Table([["", Paragraph(text, B)]], colWidths=[7*mm, w], rowHeights=None)
    t.setStyle(TableStyle([("BOX", (0, 0), (0, 0), 1, NAVY), ("VALIGN", (0, 0), (-1, -1), "TOP"),
                           ("LEFTPADDING", (1, 0), (1, 0), 8), ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
    return t

# ---------- 1. Booklet
s = [Paragraph("Think Before You Trust", H1), Paragraph("A Student Toolkit for Verifying Political Information in the Age of AI", SUB),
     Paragraph("PolFacto.ai - Facts Over Narratives", SM), Spacer(1, 6),
     Paragraph("Why this booklet?", H2),
     Paragraph("AI chatbots can explain political ideas quickly and in simple words. But they can also be out of date, miss local details, or state something wrong in a confident tone. "
               "Use a chatbot to help you understand a topic. Use authentic sources to confirm the facts.", B),
     Paragraph("What chatbots can get wrong", H2)] + bullets([
     "<b>Old information.</b> A chatbot may not know about recent laws, elections or events.",
     "<b>Invented details.</b> It can make up numbers, quotes, or the names of reports and laws.",
     "<b>Missing local context.</b> Answers about Pakistan, Khyber Pakhtunkhwa or Haripur may be thin or mixed up with other countries.",
     "<b>Hidden sources.</b> Often you cannot tell where an answer came from.",
     "<b>One-sided wording.</b> The way a question is asked can shape the answer."]) + [
     Paragraph("The five-step verification method", H2)]
for i, (t, d, qs) in enumerate(STEPS, 1):
    s.append(KeepTogether([Paragraph(f"Step {i}: {t}", ParagraphStyle("st", parent=B, fontName="Helvetica-Bold", textColor=NAVY, fontSize=11.5, spaceBefore=6)),
                           Paragraph(d, B)] + bullets(qs)))
s += [PageBreak(), Paragraph("How to classify what you found", H2)]
lt = Table([[Paragraph(f"<b>{a}</b>", B), Paragraph(b, B)] for a, b in LABELS], colWidths=[40*mm, 130*mm])
lt.setStyle(TableStyle([("BACKGROUND", (0, 0), (0, -1), PALE), ("GRID", (0, 0), (-1, -1), .5, colors.HexColor("#d5dbe6")), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
s += [lt, Paragraph("Where to check", H2),
      Paragraph("Open the website yourself by typing its address. Do not trust a link just because a chatbot or a message gave it to you.", B)]
st = Table([[Paragraph(f"<b>{a}</b>", B), Paragraph(b, B)] for a, b in SOURCES], colWidths=[40*mm, 130*mm])
st.setStyle(TableStyle([("BACKGROUND", (0, 0), (0, -1), PALE), ("GRID", (0, 0), (-1, -1), .5, colors.HexColor("#d5dbe6")), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
s += [st, Paragraph("Useful questions to ask a chatbot", H2)] + bullets([
     "\"Which document, law or report is this from? Give the exact title and date.\"",
     "\"What is the date of your information? Could this have changed?\"",
     "\"What are you not sure about in this answer?\"",
     "Then check the answer yourself. A chatbot's answer to these questions is not proof."]) + [
     Paragraph("Disclaimer", H2),
     Paragraph("This booklet is an educational resource for a student research project. It is not legal, electoral or professional advice. Always confirm important political information with an official source.", SM)]
build("PolFacto-Toolkit-Booklet.pdf", s)

# ---------- 2. Checklist
s = [Paragraph("Verification Checklist", H1), Paragraph("Use this every time a chatbot gives you political information.", SUB)]
for i, (t, d, qs) in enumerate(STEPS, 1):
    s.append(Paragraph(f"Step {i}: {t}", H2))
    for q in qs: s.append(checkbox_row(q))
s += [Paragraph("My decision", H2)] + [checkbox_row(f"<b>{a}</b>") for a, _ in LABELS] + [
      Spacer(1, 8), Paragraph("If you are still uncertain, do not share the information as fact.", SM)]
build("PolFacto-Verification-Checklist.pdf", s)

# ---------- 3. Worksheet
def line_box(label, h=22*mm):
    t = Table([[Paragraph(f"<b>{label}</b>", B)], [""]], colWidths=[174*mm], rowHeights=[None, h])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), .8, MUTED), ("BACKGROUND", (0, 0), (-1, 0), PALE), ("LINEBELOW", (0, 0), (-1, 0), .5, MUTED)]))
    return [t, Spacer(1, 5)]
s = [Paragraph("Student Verification Worksheet", H1), Paragraph("Do not write your name or any personal details on this sheet if you plan to share it.", SUB)]
s += line_box("The chatbot's claim (copy the exact words)", 24*mm) + line_box("Which chatbot, and the date you asked (optional)", 12*mm)
for i, (t, d, qs) in enumerate(STEPS[:4], 1):
    s += line_box(f"Step {i}: {t}. {qs[0]}", 24*mm)
s += line_box("Official source(s) I checked (name and website)", 20*mm)
s.append(Paragraph("Step 5: Decide before sharing", H2))
s += [checkbox_row(f"<b>{a}</b> - {b}") for a, b in LABELS] + [Spacer(1, 6)] + line_box("Notes: what surprised me or what I will do next", 22*mm)
build("PolFacto-Student-Worksheet.pdf", s)
print("done")
