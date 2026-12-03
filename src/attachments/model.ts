export const ATTACHMENT_BUCKET = 'pet-inquiry-attachments';
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 20 * 1024 * 1024;
export const PHOTO_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
export const TDS_ACCEPT = `${PHOTO_ACCEPT},.pdf,application/pdf`;
export type SelectedAttachment = { kind: 'material' | 'tds'; file: File };
export type AttachmentManifest = { kind: 'material' | 'tds'; name: string; size: number; type: string; sha256: string };
export type StoredAttachment = { id: string; inquiry_id: string; kind: 'material' | 'tds'; file_name: string; media_type: string; size_bytes: number; object_path: string; uploaded_at: string | null };

export function validAttachments(files: SelectedAttachment[]): boolean {
  return files.filter(f => f.kind === 'material').length <= 4 && files.filter(f => f.kind === 'tds').length <= 1
    && files.reduce((total, f) => total + f.file.size, 0) <= MAX_TOTAL_BYTES
    && files.every(({ kind, file }) => file.size > 0 && file.size <= MAX_FILE_BYTES && file.name.length <= 200
      && !/[\x00-\x1f\x7f]/.test(file.name)
      && (['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || (kind === 'tds' && file.type === 'application/pdf')));
}

export async function attachmentManifest(files: SelectedAttachment[]): Promise<AttachmentManifest[]> {
  return Promise.all(files.map(async ({ kind, file }) => ({
    kind, name: file.name, size: file.size, type: file.type,
    sha256: Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer())), b => b.toString(16).padStart(2, '0')).join(''),
  })));
}
