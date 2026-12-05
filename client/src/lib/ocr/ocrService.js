import { createWorker } from 'tesseract.js';
import { preprocessImageForOcr, validateImageFile } from './imagePreprocessor';

export const SUPPORTED_OCR_LANGUAGES = ['eng+ben', 'ben', 'eng'];

let activeWorker = null;
let activeLang = null;

/**
 * Checks whether the requested OCR language code is supported.
 * @param {string} lang
 * @returns {boolean}
 */
export function isSupportedOcrLanguage(lang) {
  return SUPPORTED_OCR_LANGUAGES.includes(lang);
}

/**
 * Terminates any active Tesseract.js worker to free memory.
 */
export async function terminateOcrWorker() {
  if (activeWorker) {
    try {
      await activeWorker.terminate();
    } catch {
      // Ignore worker termination errors
    } finally {
      activeWorker = null;
      activeLang = null;
    }
  }
}

/**
 * Runs local worker-based OCR on a document image for printed Bengali/English text.
 * Never logs extracted text or echoes document content in errors.
 *
 * @param {File | Blob | Buffer | string} imageInput
 * @param {{
 *   language?: string,
 *   preprocess?: boolean,
 *   onProgress?: (progress: number) => void,
 *   workerFactory?: Function,
 *   workerOptions?: object
 * }} [options]
 * @returns {Promise<{ success: boolean, text: string, confidence: number | null, errorCode: string | null }>}
 */
export async function extractPrintedText(imageInput, options = {}) {
  const language = options.language || 'eng+ben';

  if (!isSupportedOcrLanguage(language)) {
    return {
      success: false,
      text: '',
      confidence: null,
      errorCode: 'invalid_language',
    };
  }

  if (!imageInput) {
    return {
      success: false,
      text: '',
      confidence: null,
      errorCode: 'missing_file',
    };
  }

  if (typeof Blob !== 'undefined' && imageInput instanceof Blob) {
    const fileCheck = validateImageFile(imageInput);
    if (!fileCheck.valid) {
      return {
        success: false,
        text: '',
        confidence: null,
        errorCode: fileCheck.errorCode,
      };
    }
  }

  const factory = options.workerFactory || createWorker;

  try {
    const processedInput =
      options.preprocess !== false
        ? await preprocessImageForOcr(imageInput)
        : imageInput;

    if (!activeWorker || activeLang !== language || options.workerFactory) {
      await terminateOcrWorker();
      const localWorkerOptions =
        typeof window !== 'undefined'
          ? {
              workerPath: '/ocr/worker.min.js',
              corePath: '/ocr/',
              langPath: '/ocr/tessdata',
              cacheMethod: 'none',
            }
          : {};
      activeWorker = await factory(language, 1, {
        ...localWorkerOptions,
        ...(options.workerOptions || {}),
        logger: (message) => {
          if (
            typeof options.onProgress === 'function' &&
            message?.status === 'recognizing text' &&
            typeof message.progress === 'number'
          ) {
            options.onProgress(Math.round(message.progress * 100));
          }
        },
      });
      activeLang = language;
    }

    const result = await activeWorker.recognize(processedInput);
    const extracted = (result?.data?.text || '').trim();
    const confidence =
      typeof result?.data?.confidence === 'number'
        ? Math.round(result.data.confidence)
        : null;

    if (!extracted) {
      return {
        success: false,
        text: '',
        confidence,
        errorCode: 'empty_ocr_result',
      };
    }

    return {
      success: true,
      text: extracted,
      confidence,
      errorCode: null,
    };
  } catch {
    await terminateOcrWorker();
    return {
      success: false,
      text: '',
      confidence: null,
      errorCode: 'ocr_failed',
    };
  }
}
