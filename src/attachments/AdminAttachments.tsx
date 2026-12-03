import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, LoaderCircle } from 'lucide-react';
import { getSupabase } from '../integrations/supabase/client';
import { ATTACHMENT_BUCKET, type StoredAttachment } from './model';
import './attachments.css';

export function AdminAttachments({ inquiryId, userId, onAccessLost }: { inquiryId: string; userId: string; onAccessLost: (reason: 'expired' | 'denied') => void }) {
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState('');
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const query = useQuery({
    queryKey: ['admin-attachments', userId, inquiryId],
    queryFn: async ({ signal }) => {
      const result = await getSupabase().from('pet_inquiry_attachments').select('*').eq('inquiry_id', inquiryId).order('position').abortSignal(signal);
      if (result.status === 401) onAccessLost('expired');
      if (result.status === 403) onAccessLost('denied');
      if (result.error) throw result.error;
      return result.data as StoredAttachment[];
    },
  });
  async function download(file: StoredAttachment) {
    setError(''); setDownloading(file.id);
    try {
      const { data, error: failure } = await getSupabase().storage.from(ATTACHMENT_BUCKET).download(file.object_path);
      if (failure || !data) throw failure;
      if (!mounted.current) return;
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url; link.download = file.file_name; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { if (mounted.current) setError('Priloge ni mogoče prenesti. Preverite povezavo in poskusite znova.'); }
    finally { if (mounted.current) setDownloading(''); }
  }
  if (!query.isPending && !query.isError && !query.data?.length) return null;
  return <div className="admin-notes"><h3>Fotografije materiala in TDS</h3>
    {query.isPending ? <p role="status">Nalaganje prilog …</p> : query.isError ? <p className="admin-error" role="alert">Prilog ni mogoče naložiti. <button type="button" onClick={() => void query.refetch()}>Poskusi znova</button></p> :
      <ul className="admin-attachment-list">{query.data.map(file => <li key={file.id}>
        <button type="button" className="admin-button" disabled={!file.uploaded_at || Boolean(downloading)} onClick={() => void download(file)}>
          {downloading === file.id ? <LoaderCircle size={16} className="admin-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
          {file.kind === 'material' ? 'Fotografija materiala' : 'TDS'} · {file.file_name}
        </button><small>{(file.size_bytes / 1024 / 1024).toFixed(1)} MB{!file.uploaded_at && ' · Nalaganje še ni potrjeno'}</small>
      </li>)}</ul>}
    {error && <p className="admin-error" role="alert">{error}</p>}
  </div>;
}
