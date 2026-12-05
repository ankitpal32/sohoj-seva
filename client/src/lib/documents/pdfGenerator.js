import { jsPDF } from 'jspdf';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MARGIN_MM = 14;

// 150 DPI canvas dimensions for crisp A4 rendering
const CANVAS_WIDTH = 1240;
const CANVAS_HEIGHT = 1754;
const CANVAS_MARGIN = 82;
const CONTENT_WIDTH = CANVAS_WIDTH - CANVAS_MARGIN * 2;
const FONT_FAMILY = '"Noto Sans Bengali", system-ui, -apple-system, sans-serif';

function buildDocumentLines(docModel, language) {
  const lang = language === 'bn' ? 'bn' : 'en';
  const lines = [];

  lines.push({
    type: 'brand',
    text: `${docModel.branding.name}  |  ${docModel.schemeName}`,
  });

  if (docModel.docType === 'application_draft') {
    lines.push({
      type: 'banner',
      text: docModel.branding.draftBanner,
    });
  } else if (docModel.docType === 'insights_report') {
    lines.push({
      type: 'banner',
      text:
        lang === 'bn'
          ? 'অপারেশনাল ইনসাইটস সারসংক্ষেপ — ব্যক্তিগত তথ্যবিহীন'
          : 'OPERATIONAL INSIGHTS SUMMARY — NO PERSONAL DATA',
    });
  } else {
    lines.push({
      type: 'banner',
      text:
        lang === 'bn'
          ? 'সহায়তা চেকলিস্ট — সরকারি আবেদনপত্র নয়'
          : 'PREPARATION CHECKLIST — NOT AN OFFICIAL SUBMISSION',
    });
  }

  lines.push({
    type: 'meta',
    text: `${lang === 'bn' ? 'সেশন আইডি' : 'Session ID'}: ${docModel.sessionId}   |   ${
      lang === 'bn' ? 'তারিখ' : 'Date'
    }: ${docModel.generatedDate}   |   ${
      lang === 'bn' ? 'অবস্থা' : 'Status'
    }: ${docModel.status}`,
  });

  if (docModel.docType === 'checklist') {
    lines.push({
      type: 'heading',
      text: lang === 'bn' ? '১. প্রাথমিক যোগ্যতার সারসংক্ষেপ' : '1. Eligibility Summary',
    });
    lines.push({ type: 'body_bold', text: docModel.eligibilitySummary.title });
    lines.push({ type: 'body', text: docModel.eligibilitySummary.description });

    lines.push({
      type: 'heading',
      text: lang === 'bn' ? '২. প্রয়োজনীয় নথিপত্রের তালিকা' : '2. Required Document Checklist',
    });
    for (const doc of docModel.requiredDocuments) {
      lines.push({
        type: 'bullet',
        text: `${doc.label} — [${doc.status}]`,
      });
    }

    if (docModel.missingDocuments.length > 0) {
      lines.push({
        type: 'heading',
        text: lang === 'bn' ? '৩. অনুপস্থিত নথিপত্র' : '3. Missing Documents',
      });
      for (const doc of docModel.missingDocuments) {
        lines.push({ type: 'bullet', text: doc.label });
      }
    }

    if (docModel.manualReviewDocuments.length > 0) {
      lines.push({
        type: 'heading',
        text:
          lang === 'bn'
            ? '৪. ম্যানুয়াল যাচাই প্রয়োজন এমন নথি'
            : '4. Documents Requiring Manual Review',
      });
      for (const doc of docModel.manualReviewDocuments) {
        lines.push({ type: 'bullet', text: doc.label });
      }
    }

    if (docModel.unresolvedQuestions.length > 0) {
      lines.push({
        type: 'heading',
        text:
          lang === 'bn'
            ? '৫. অসম্পূর্ণ বা অমীমাংসিত প্রশ্ন'
            : '5. Unresolved Questions',
      });
      for (const q of docModel.unresolvedQuestions) {
        lines.push({ type: 'bullet', text: `${q.label}: ${q.answer}` });
      }
    }

    lines.push({
      type: 'heading',
      text: lang === 'bn' ? 'অপারেটরের পরবর্তী করণীয়' : 'Next Steps for Operator',
    });
    for (const step of docModel.nextStepsOperator) {
      lines.push({ type: 'bullet', text: step });
    }

    lines.push({
      type: 'heading',
      text: lang === 'bn' ? 'নাগরিকের পরবর্তী করণীয়' : 'Next Steps for Citizen',
    });
    for (const step of docModel.nextStepsCitizen) {
      lines.push({ type: 'bullet', text: step });
    }
  } else if (docModel.docType === 'insights_report') {
    const ov = docModel.insights.overview;
    lines.push({
      type: 'heading',
      text: lang === 'bn' ? '১. সামগ্রিক সারসংক্ষেপ' : '1. Overview Metrics',
    });
    lines.push({
      type: 'bullet',
      text: `${lang === 'bn' ? 'মোট সহায়তা সেশন' : 'Total Assistance Sessions'}: ${ov.totalSessions}`,
    });
    lines.push({
      type: 'bullet',
      text: `${lang === 'bn' ? 'সম্পন্ন প্রাথমিক যাচাই' : 'Completed Assessments'}: ${ov.completedAssessments}`,
    });
    lines.push({
      type: 'bullet',
      text: `${lang === 'bn' ? 'পর্যালোচনা বাকি' : 'Assessments Awaiting Review'}: ${ov.awaitingReviewAssessments}`,
    });
    lines.push({
      type: 'bullet',
      text: `${lang === 'bn' ? 'সম্পূর্ণ নথি চেকলিস্ট' : 'Complete Checklists'}: ${ov.completeChecklistSessions}`,
    });
    lines.push({
      type: 'bullet',
      text: `${lang === 'bn' ? 'অনুপস্থিত নথিযুক্ত সেশন' : 'Sessions with Missing Docs'}: ${ov.missingDocumentSessions}`,
    });
    lines.push({
      type: 'bullet',
      text: `${lang === 'bn' ? 'ম্যানুয়াল যাচাই প্রয়োজন' : 'Manual Review Sessions'}: ${ov.manualReviewSessions}`,
    });
  } else {
    lines.push({
      type: 'heading',
      text:
        lang === 'bn'
          ? 'আবেদন প্রস্তুতির তথ্যসমূহ'
          : 'Application Preparation Fields',
    });

    for (const field of docModel.fields) {
      const displayVal = field.isMissing
        ? lang === 'bn'
          ? '[তথ্য অনুপস্থিত]'
          : '[Missing / Unconfirmed]'
        : field.value;
      lines.push({
        type: 'body_bold',
        text: `${field.label} (${field.provenance})`,
      });
      lines.push({
        type: 'body',
        text: displayVal,
      });
    }
  }

  lines.push({
    type: 'disclaimer',
    text: docModel.branding.disclaimer,
  });

  return lines;
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const result = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      result.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) result.push(current);
  return result.length > 0 ? result : [''];
}

function renderPagesOnCanvas(lines, language) {
  const pages = [];
  const createPageCanvas = () => {
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    return { canvas, ctx };
  };

  let { canvas, ctx } = createPageCanvas();
  let y = CANVAS_MARGIN;
  const maxY = CANVAS_HEIGHT - CANVAS_MARGIN - 40;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > maxY) {
      pages.push(canvas);
      const next = createPageCanvas();
      canvas = next.canvas;
      ctx = next.ctx;
      y = CANVAS_MARGIN;
    }
  };

  for (const block of lines) {
    if (block.type === 'brand') {
      ctx.font = `700 28px ${FONT_FAMILY}`;
      ctx.fillStyle = '#702900';
      const wrapped = wrapCanvasText(ctx, block.text, CONTENT_WIDTH);
      ensureSpace(wrapped.length * 36 + 14);
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN, y);
        y += 36;
      }
      y += 8;
    } else if (block.type === 'banner') {
      ctx.font = `700 20px ${FONT_FAMILY}`;
      const wrapped = wrapCanvasText(ctx, block.text, CONTENT_WIDTH - 24);
      const boxH = wrapped.length * 28 + 20;
      ensureSpace(boxH + 14);
      ctx.fillStyle = '#F7E5D2';
      ctx.fillRect(CANVAS_MARGIN, y - 20, CONTENT_WIDTH, boxH);
      ctx.strokeStyle = '#F5A000';
      ctx.lineWidth = 2;
      ctx.strokeRect(CANVAS_MARGIN, y - 20, CONTENT_WIDTH, boxH);
      ctx.fillStyle = '#702900';
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN + 12, y + 4);
        y += 28;
      }
      y += 18;
    } else if (block.type === 'meta') {
      ctx.font = `400 18px ${FONT_FAMILY}`;
      ctx.fillStyle = '#702900';
      const wrapped = wrapCanvasText(ctx, block.text, CONTENT_WIDTH);
      ensureSpace(wrapped.length * 26 + 12);
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN, y);
        y += 26;
      }
      ctx.strokeStyle = '#F7E5D2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(CANVAS_MARGIN, y);
      ctx.lineTo(CANVAS_WIDTH - CANVAS_MARGIN, y);
      ctx.stroke();
      y += 22;
    } else if (block.type === 'heading') {
      ctx.font = `700 22px ${FONT_FAMILY}`;
      ctx.fillStyle = '#D95A00';
      const wrapped = wrapCanvasText(ctx, block.text, CONTENT_WIDTH);
      ensureSpace(wrapped.length * 30 + 18);
      y += 10;
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN, y);
        y += 30;
      }
      y += 4;
    } else if (block.type === 'body_bold') {
      ctx.font = `600 19px ${FONT_FAMILY}`;
      ctx.fillStyle = '#0f172a';
      const wrapped = wrapCanvasText(ctx, block.text, CONTENT_WIDTH);
      ensureSpace(wrapped.length * 26 + 6);
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN, y);
        y += 26;
      }
    } else if (block.type === 'bullet') {
      ctx.font = `400 19px ${FONT_FAMILY}`;
      ctx.fillStyle = '#1e293b';
      const wrapped = wrapCanvasText(ctx, `• ${block.text}`, CONTENT_WIDTH - 16);
      ensureSpace(wrapped.length * 26 + 6);
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN + 12, y);
        y += 26;
      }
      y += 4;
    } else if (block.type === 'disclaimer') {
      ctx.font = `600 17px ${FONT_FAMILY}`;
      ctx.fillStyle = '#475569';
      const wrapped = wrapCanvasText(ctx, block.text, CONTENT_WIDTH);
      ensureSpace(wrapped.length * 24 + 20);
      y += 14;
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN, y);
        y += 24;
      }
    } else {
      ctx.font = `400 19px ${FONT_FAMILY}`;
      ctx.fillStyle = '#334155';
      const wrapped = wrapCanvasText(ctx, block.text, CONTENT_WIDTH);
      ensureSpace(wrapped.length * 26 + 10);
      for (const line of wrapped) {
        ctx.fillText(line, CANVAS_MARGIN, y);
        y += 26;
      }
      y += 8;
    }
  }

  pages.push(canvas);

  // Add page numbers at bottom of each page
  const total = pages.length;
  pages.forEach((pCanvas, idx) => {
    const pCtx = pCanvas.getContext('2d');
    pCtx.font = `400 16px ${FONT_FAMILY}`;
    pCtx.fillStyle = '#64748b';
    const footerLabel =
      language === 'bn'
        ? `পৃষ্ঠা ${idx + 1} / ${total}`
        : `Page ${idx + 1} of ${total}`;
    pCtx.fillText(footerLabel, CANVAS_MARGIN, CANVAS_HEIGHT - 38);
  });

  return pages;
}

function buildFallbackStructuralPdf(pdf, lines) {
  let y = MARGIN_MM + 6;
  const maxY = A4_HEIGHT_MM - MARGIN_MM - 10;

  for (const block of lines) {
    const fontSize = block.type === 'brand' ? 14 : block.type === 'heading' ? 12 : 10;
    pdf.setFontSize(fontSize);
    const safeAscii = String(block.text || '').replace(/[^\x20-\x7E]/g, '?');
    const wrapped = pdf.splitTextToSize(safeAscii, A4_WIDTH_MM - MARGIN_MM * 2);

    if (y + wrapped.length * 5.5 > maxY) {
      pdf.addPage('a4', 'portrait');
      y = MARGIN_MM + 6;
    }

    pdf.text(wrapped, MARGIN_MM, y);
    y += wrapped.length * 5.2 + 2.5;
  }
}

/**
 * Builds an A4 PDF document for either a checklist or an application preparation draft.
 * Uses browser Canvas shaping for accurate Bengali Unicode conjuncts and matras.
 *
 * @param {object} docModel
 * @param {'en' | 'bn'} [language]
 * @returns {{ blob: Blob, arrayBuffer: ArrayBuffer, filename: string, pageCount: number, renderedViaCanvas: boolean }}
 */
export function buildDocumentPdf(docModel, language) {
  const lang = language || docModel.language || 'bn';
  const lines = buildDocumentLines(docModel, lang);
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  let renderedViaCanvas = false;

  if (typeof document !== 'undefined') {
    try {
      const testCanvas = document.createElement('canvas');
      if (testCanvas && typeof testCanvas.getContext === 'function' && testCanvas.getContext('2d')) {
        const canvases = renderPagesOnCanvas(lines, lang);
        canvases.forEach((canvas, idx) => {
          if (idx > 0) pdf.addPage('a4', 'portrait');
          const imgData = canvas.toDataURL('image/png');
          pdf.addImage(imgData, 'PNG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM);
        });
        renderedViaCanvas = true;
      }
    } catch {
      renderedViaCanvas = false;
    }
  }

  if (!renderedViaCanvas) {
    buildFallbackStructuralPdf(pdf, lines);
  }

  const arrayBuffer = pdf.output('arraybuffer');
  const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
  const prefix =
    docModel.docType === 'application_draft'
      ? 'sohoj-seva-draft'
      : docModel.docType === 'insights_report'
        ? 'sohoj-seva-insights'
        : 'sohoj-seva-checklist';
  const filename = `${prefix}-${docModel.sessionId}-${lang}.pdf`;

  return {
    blob,
    arrayBuffer,
    filename,
    pageCount: pdf.getNumberOfPages(),
    renderedViaCanvas,
  };
}

/**
 * Triggers browser download of a generated PDF Blob.
 * @param {Blob} blob
 * @param {string} filename
 */
export function downloadPdfBlob(blob, filename) {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
