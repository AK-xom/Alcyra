import axios from 'axios';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export interface CloudinaryUploadResponse {
  public_id: string;
  version: number;
  signature: string;
  width: number;
  height: number;
  format: string;
  resource_type: string;
  created_at: string;
  tags: string[];
  bytes: number;
  type: string;
  etag: string;
  placeholder: boolean;
  url: string;
  secure_url: string;
  access_mode: string;
  original_filename: string;
}

/**
 * Uploads a single image to Cloudinary using unsigned upload preset
 */
export const uploadImage = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<CloudinaryUploadResponse> => {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Cloudinary configuration missing. Please check environment variables.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  try {
    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      formData,
      {
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percentCompleted);
          }
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Cloudinary upload error:', error);
    throw new Error(error.response?.data?.error?.message || 'Failed to upload image to Cloudinary');
  }
};

/**
 * Deletes an image from Cloudinary
 * NOTE: For security, deletion should typically be handled via backend if using sensitive credentials.
 * For client-side deletion, you'd usually need a signed request.
 * We'll provide a placeholder or use the public_id to track for cleanup.
 */
export const deleteImage = async (publicId: string): Promise<void> => {
  console.warn('Delete functionality requested for:', publicId);
  // Implementation depends on whether we use signed uploads or a backend proxy.
  // Many developers choose to only "remove" the association in Firestore 
  // and handle actual CDN cleanup via a server-side cron job or background task.
};

/**
 * Generates an optimized Cloudinary URL with transformations
 */
export const getOptimizedUrl = (url: string, options: { width?: number; height?: number; crop?: string; quality?: string } = {}) => {
  if (!url || !url.includes('cloudinary.com')) return url;

  const { width, height, crop = 'fill', quality = 'auto' } = options;
  const transformations = [
    `f_auto`, // automatic format (WebP/AVIF)
    `q_${quality}`, // automatic quality
  ];

  if (width) transformations.push(`w_${width}`);
  if (height) transformations.push(`h_${height}`);
  if (width && height) transformations.push(`c_${crop}`);

  const transformationString = transformations.join(',');
  return url.replace('/upload/', `/upload/${transformationString}/`);
};
