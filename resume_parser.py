"""
resume_parser.py
----------------
Utility to extract clean text from a candidate's resume file.

Supported formats:
  - PDF  (.pdf)   → via pypdf
  - Word (.docx)  → via python-docx
  - Text (.txt)   → plain read

Usage:
    from resume_parser import load_resume_text
    text = load_resume_text("path/to/resume.pdf")
"""

import os
import io
from pathlib import Path


def parse_pdf_bytes(content: bytes) -> str:
    """Extract text from PDF raw bytes."""
    try:
        from pypdf import PdfReader
    except ImportError:
        raise ImportError("pypdf is required to parse PDF files. Install with: pip install pypdf")

    stream = io.BytesIO(content)
    reader = PdfReader(stream)
    pages_text = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            pages_text.append(text.strip())
    return "\n\n".join(pages_text)


def parse_docx_bytes(content: bytes) -> str:
    """Extract text from Word .docx raw bytes."""
    try:
        import docx
    except ImportError:
        raise ImportError("python-docx is required. Install with: pip install python-docx")

    stream = io.BytesIO(content)
    doc = docx.Document(stream)
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    return "\n".join(paragraphs)



def load_resume_text(file_path: str) -> str:
    """
    Load and return the full plain text from a resume file.

    Args:
        file_path: Absolute or relative path to the resume file.
                   Supported: .pdf, .docx, .txt

    Returns:
        A single string containing all the text in the resume.

    Raises:
        FileNotFoundError: If the file does not exist.
        ValueError: If the file format is not supported.
    """
    path = Path(file_path)

    # ── Check file exists ──
    if not path.exists():
        raise FileNotFoundError(f"Resume file not found: {file_path}")

    extension = path.suffix.lower()

    # ── PDF ──
    if extension == ".pdf":
        return _read_pdf(path)

    # ── Word Document ──
    elif extension == ".docx":
        return _read_docx(path)

    # ── Plain Text ──
    elif extension == ".txt":
        return _read_txt(path)

    else:
        raise ValueError(
            f"Unsupported file format: '{extension}'. "
            "Please provide a .pdf, .docx, or .txt file."
        )


def _read_pdf(path: Path) -> str:
    """Extract text from a PDF file using pypdf."""
    try:
        from pypdf import PdfReader
    except ImportError:
        raise ImportError(
            "pypdf is required to parse PDF files. "
            "Install it with: pip install pypdf"
        )

    reader = PdfReader(str(path))
    pages_text = []

    for page in reader.pages:
        text = page.extract_text()
        if text:
            pages_text.append(text.strip())

    full_text = "\n\n".join(pages_text)

    if not full_text.strip():
        raise ValueError(
            f"Could not extract any text from '{path.name}'. "
            "The PDF might be image-based (scanned). Please use a text-based PDF."
        )

    return full_text


def _read_docx(path: Path) -> str:
    """Extract text from a Word .docx file using python-docx."""
    try:
        import docx
    except ImportError:
        raise ImportError(
            "python-docx is required to parse Word files. "
            "Install it with: pip install python-docx"
        )

    doc = docx.Document(str(path))
    paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
    full_text = "\n".join(paragraphs)

    if not full_text.strip():
        raise ValueError(
            f"Could not extract any text from '{path.name}'. "
            "The document might be empty or use non-standard formatting."
        )

    return full_text


def _read_txt(path: Path) -> str:
    """Read a plain text resume file."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            text = f.read()
    except UnicodeDecodeError:
        # Fallback to latin-1 for older text files
        with open(path, "r", encoding="latin-1") as f:
            text = f.read()

    if not text.strip():
        raise ValueError(f"The file '{path.name}' appears to be empty.")

    return text


def get_file_info(file_path: str) -> dict:
    """
    Return basic info about the resume file (for logging/display).
    """
    path = Path(file_path)
    return {
        "filename": path.name,
        "format": path.suffix.upper().lstrip("."),
        "size_kb": round(path.stat().st_size / 1024, 2) if path.exists() else None,
    }
