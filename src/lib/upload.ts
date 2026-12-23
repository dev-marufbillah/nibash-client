/**
 * Free direct-to-Cloudinary uploads (unsigned preset).
 *
 * Configure with NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and
 * NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET (an unsigned upload preset on a
 * free Cloudinary account). When these are not set, uploadMedia reports
 * `configured: false` and forms fall back to pasting image URLs — the UI
 * says so honestly instead of pretending to upload.
 */

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "";

export const uploadConfigured = Boolean(CLOUD_NAME.trim() && UPLOAD_PRESET.trim());

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export function validateMediaFile(file: File): string | null {
  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");
  if (!isImage && !isVideo) {
    return `"${file.name}" is not an image or video file.`;
  }
  const max = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > max) {
    return `"${file.name}" is too large (max ${isVideo ? "50 MB" : "10 MB"}).`;
  }
  return null;
}

export async function uploadMedia(file: File): Promise<string> {
  if (!uploadConfigured) {
    throw new Error("File upload is not configured yet. Please paste image URLs instead.");
  }
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", UPLOAD_PRESET);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, {
    method: "POST",
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Upload failed for "${file.name}". Please try again.`);
  }
  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error(`Upload failed for "${file.name}". Please try again.`);
  }
  return data.secure_url;
}
