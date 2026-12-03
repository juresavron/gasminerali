import { ATTACHMENT_BUCKET, type AttachmentManifest, type SelectedAttachment, type StoredAttachment } from './model';

/** An unguessable reservation grants insert-only access; files stay private. */
export async function uploadAttachments(inquiryId: string, requestId: string, files: SelectedAttachment[], manifest: AttachmentManifest[], signal: AbortSignal) {
  if (!files.length) return;
  // Keep the storage SDK out of the public page's initial download.
  const { getSupabase } = await import('../integrations/supabase/client');
  const client = getSupabase();
  const { data, error } = await client.rpc('reserve_pet_attachments', { _inquiry_id: inquiryId, _request_id: requestId, _files: manifest }).abortSignal(signal);
  if (error || !Array.isArray(data) || data.length !== files.length) throw new Error('Attachment reservation failed');
  for (let index = 0; index < files.length; index++) {
    signal.throwIfAborted();
    const attachment = data[index] as StoredAttachment;
    if (!attachment.uploaded_at) {
      const { error: uploadError } = await client.storage.from(ATTACHMENT_BUCKET).upload(attachment.object_path, files[index].file, {
        contentType: files[index].file.type, upsert: false, cacheControl: '0',
      });
      // An interrupted response may leave a completed upload. The confirmation
      // RPC checks the actual private object before allowing the receipt.
      if (uploadError && !['409', '400'].includes(String(uploadError.statusCode))) throw uploadError;
    }
  }
  signal.throwIfAborted();
  const { data: complete, error: confirmError } = await client.rpc('confirm_pet_attachments', { _inquiry_id: inquiryId, _request_id: requestId }).abortSignal(signal);
  if (confirmError || complete !== true) throw new Error('Attachment receipt not confirmed');
}
