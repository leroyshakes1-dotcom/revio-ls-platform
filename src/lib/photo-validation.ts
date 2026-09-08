export interface PhotoValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const MIN_WIDTH = 800;
const MIN_HEIGHT = 600;
const MIN_FILE_SIZE = 50 * 1024; // 50KB
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

export function validatePhotoClient(file: File): PhotoValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // File size checks
  if (file.size < MIN_FILE_SIZE) {
    errors.push(`Image too small (${(file.size / 1024).toFixed(0)}KB). Minimum ${MIN_FILE_SIZE / 1024}KB required.`);
  }
  if (file.size > MAX_FILE_SIZE) {
    errors.push(`Image too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum ${MAX_FILE_SIZE / (1024 * 1024)}MB allowed.`);
  }

  // Type check
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    errors.push(`Invalid format (${file.type}). Use JPEG, PNG, or WebP.`);
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function validatePhotoDimensions(img: HTMLImageElement): PhotoValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (img.naturalWidth < MIN_WIDTH || img.naturalHeight < MIN_HEIGHT) {
    errors.push(`Resolution too low (${img.naturalWidth}×${img.naturalHeight}). Minimum ${MIN_WIDTH}×${MIN_HEIGHT} required.`);
  }

  if (img.naturalWidth < 1200) {
    warnings.push(`Higher resolution recommended (1200px+ width) for best display quality.`);
  }

  const aspect = img.naturalWidth / img.naturalHeight;
  if (aspect < 0.5 || aspect > 3) {
    warnings.push('Unusual aspect ratio detected. Standard landscape (16:9 or 4:3) recommended.');
  }

  return { valid: errors.length === 0, errors, warnings };
}
