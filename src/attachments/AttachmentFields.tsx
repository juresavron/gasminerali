import { useEffect, useState } from 'react';
import { FileText, ImagePlus, X } from 'lucide-react';
import { getAttachmentCopy } from './copy';
import { PHOTO_ACCEPT, TDS_ACCEPT, validAttachments, type SelectedAttachment } from './model';
import './attachments.css';

function Preview({ file }: { file: File }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return url ? <img src={url} alt="" /> : <FileText size={24} aria-hidden="true" />;
}

export function AttachmentFields({ language, optional, files, onChange, onError }: {
  language: string; optional: string; files: SelectedAttachment[];
  onChange: (files: SelectedAttachment[]) => void; onError: (message: string) => void;
}) {
  const t = getAttachmentCopy(language);
  function add(kind: SelectedAttachment['kind'], selected: FileList | null) {
    if (!selected?.length) return;
    const additions = Array.from(selected).map(file => ({ kind, file }));
    const next = kind === 'tds' ? [...files.filter(f => f.kind !== 'tds'), ...additions] : [...files, ...additions];
    if (!validAttachments(next)) { onError(t.invalid); return; }
    onError(''); onChange(next);
  }
  return <fieldset className="inquiry-section inquiry-attachments">
    <legend>{t.section} <span className="inquiry-optional">({optional})</span></legend>
    <div className="inquiry-grid">
      {(['material', 'tds'] as const).map(kind => <div className="attachment-field" key={kind}>
        <label className="attachment-picker">
          {kind === 'material' ? <ImagePlus size={22} aria-hidden="true" /> : <FileText size={22} aria-hidden="true" />}
          <strong>{kind === 'material' ? t.photos : t.tds}</strong>
          <small>{kind === 'material' ? t.photoHelp : t.tdsHelp}</small>
          <input type="file" name={kind === 'material' ? 'materialPhotos' : 'technicalDataSheet'} multiple={kind === 'material'} accept={kind === 'material' ? PHOTO_ACCEPT : TDS_ACCEPT}
            onChange={event => { add(kind, event.currentTarget.files); event.currentTarget.value = ''; }} />
        </label>
        <ul className="attachment-list">
          {files.map((entry, index) => entry.kind === kind && <li key={index}>
            <Preview file={entry.file} /><span>{entry.file.name}<small>{(entry.file.size / 1024 / 1024).toFixed(1)} MB</small></span>
            <button type="button" aria-label={`${t.remove}: ${entry.file.name}`} onClick={() => { onChange(files.filter((_, i) => i !== index)); onError(''); }}><X size={18} aria-hidden="true" /></button>
          </li>)}
        </ul>
      </div>)}
    </div>
  </fieldset>;
}
