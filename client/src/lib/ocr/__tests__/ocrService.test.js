import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_IMAGE_BYTES, validateImageFile } from '../imagePreprocessor';
import {
  SUPPORTED_OCR_LANGUAGES,
  extractPrintedText,
  isSupportedOcrLanguage,
  terminateOcrWorker,
} from '../ocrService';

describe('OCR Service & Image Validation', () => {
  afterEach(async () => {
    await terminateOcrWorker();
  });

  it('validates supported OCR languages (eng+ben, ben, eng)', () => {
    expect(SUPPORTED_OCR_LANGUAGES).toEqual(['eng+ben', 'ben', 'eng']);
    expect(isSupportedOcrLanguage('ben')).toBe(true);
    expect(isSupportedOcrLanguage('eng')).toBe(true);
    expect(isSupportedOcrLanguage('eng+ben')).toBe(true);
    expect(isSupportedOcrLanguage('fra')).toBe(false);
  });

  it('rejects empty, oversized, and unsupported image files', () => {
    expect(validateImageFile(null)).toEqual({
      valid: false,
      errorCode: 'missing_file',
    });
    expect(validateImageFile({ size: 0, type: 'image/png' })).toEqual({
      valid: false,
      errorCode: 'empty_file',
    });
    expect(
      validateImageFile({ size: MAX_IMAGE_BYTES + 1, type: 'image/png' })
    ).toEqual({
      valid: false,
      errorCode: 'file_too_large',
    });
    expect(
      validateImageFile({ size: 1024, type: 'application/pdf' })
    ).toEqual({
      valid: false,
      errorCode: 'unsupported_type',
    });
  });

  it('returns invalid_language error when an unsupported OCR language is requested', async () => {
    const res = await extractPrintedText('fake-image', { language: 'xyz' });
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('invalid_language');
  });

  it('extracts printed English and Bengali text via worker and reports progress', async () => {
    const progressUpdates = [];
    const mockWorker = {
      recognize: vi.fn(async () => ({
        data: {
          text: 'Sohoj Seva\nসহজ সেবা',
          confidence: 88.4,
        },
      })),
      terminate: vi.fn(async () => {}),
    };

    const workerFactory = vi.fn(async (_lang, _oem, opts) => {
      opts.logger({ status: 'recognizing text', progress: 0.5 });
      opts.logger({ status: 'recognizing text', progress: 1 });
      return mockWorker;
    });

    const res = await extractPrintedText(
      new Blob(['synthetic'], { type: 'image/png' }),
      {
        language: 'eng+ben',
        preprocess: false,
        onProgress: (p) => progressUpdates.push(p),
        workerFactory,
      }
    );

    expect(res.success).toBe(true);
    expect(res.text).toBe('Sohoj Seva\nসহজ সেবা');
    expect(res.confidence).toBe(88);
    expect(progressUpdates).toEqual([50, 100]);
  });

  it('handles empty OCR output and worker failures cleanly without exposing sensitive text', async () => {
    const emptyWorkerFactory = vi.fn(async () => ({
      recognize: vi.fn(async () => ({ data: { text: '   ', confidence: 0 } })),
      terminate: vi.fn(async () => {}),
    }));

    const emptyRes = await extractPrintedText(
      new Blob(['blank'], { type: 'image/png' }),
      { language: 'eng', preprocess: false, workerFactory: emptyWorkerFactory }
    );
    expect(emptyRes.success).toBe(false);
    expect(emptyRes.errorCode).toBe('empty_ocr_result');

    const failingWorkerFactory = vi.fn(async () => {
      throw new Error('Worker load failed');
    });

    const failRes = await extractPrintedText(
      new Blob(['corrupt'], { type: 'image/png' }),
      { language: 'ben', preprocess: false, workerFactory: failingWorkerFactory }
    );
    expect(failRes.success).toBe(false);
    expect(failRes.errorCode).toBe('ocr_failed');
  });
});
