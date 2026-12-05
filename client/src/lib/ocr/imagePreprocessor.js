export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/bmp',
]);

/**
 * Validates an uploaded image file before preview or OCR.
 * Never logs or exposes file contents.
 * @param {File | Blob | { size?: number, type?: string } | null | undefined} file
 * @returns {{ valid: boolean, errorCode: string | null }}
 */
export function validateImageFile(file) {
  if (!file) {
    return { valid: false, errorCode: 'missing_file' };
  }

  if (typeof file.size === 'number' && file.size <= 0) {
    return { valid: false, errorCode: 'empty_file' };
  }

  if (typeof file.size === 'number' && file.size > MAX_IMAGE_BYTES) {
    return { valid: false, errorCode: 'file_too_large' };
  }

  if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return { valid: false, errorCode: 'unsupported_type' };
  }

  return { valid: true, errorCode: null };
}

/**
 * Lightweight browser-only grayscale + mild contrast enhancement for printed text.
 * Falls back to returning the original input when Canvas/DOM is unavailable.
 * @param {Blob | File | string} input
 * @param {{ maxWidth?: number, contrast?: number }} [options]
 * @returns {Promise<Blob | File | string>}
 */
export async function preprocessImageForOcr(input, options = {}) {
  if (
    typeof document === 'undefined' ||
    typeof createImageBitmap !== 'function' ||
    !(input instanceof Blob)
  ) {
    return input;
  }

  const maxWidth = options.maxWidth ?? 2000;
  const contrast = options.contrast ?? 1.2;

  try {
    const bitmap = await createImageBitmap(input);
    const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      bitmap.close?.();
      return input;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const adjusted = Math.min(255, Math.max(0, (gray - 128) * contrast + 128));
      data[i] = adjusted;
      data[i + 1] = adjusted;
      data[i + 2] = adjusted;
    }

    ctx.putImageData(imageData, 0, 0);

    const processedBlob = await new Promise((resolve) =>
      canvas.toBlob((blob) => resolve(blob || input), 'image/png')
    );

    return processedBlob;
  } catch {
    return input;
  }
}
