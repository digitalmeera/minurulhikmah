import React, { useId, useState } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { sanitizeMediaUrl } from '../../utils/cmsLogic';

interface AdminMediaFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  previewClassName?: string;
  onRequestDelete?: (itemName: string, confirmFn: () => void) => void;
}

export const AdminMediaField: React.FC<AdminMediaFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'https://... atau unggah file gambar',
  previewClassName = 'w-24 h-16 object-cover rounded-lg border border-slate-200 bg-slate-50',
  onRequestDelete,
}) => {
  const inputId = useId();
  const fileId = useId();
  const [uploadError, setUploadError] = useState<string | null>(null);

  const safePreview = sanitizeMediaUrl(value);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('File harus berupa gambar (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Ukuran file maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    if (onRequestDelete) {
      onRequestDelete(`File / Gambar (${label})`, () => onChange(''));
    } else {
      onChange('');
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-xs font-bold text-slate-700">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
        />
        <label
          htmlFor={fileId}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0d5728] border border-emerald-200 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Unggah File</span>
          <input
            id={fileId}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="sr-only"
          />
        </label>
        {safePreview && (
          <button
            type="button"
            onClick={handleClearImage}
            aria-label={`Hapus file ${label}`}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus File</span>
          </button>
        )}
      </div>
      {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
      {safePreview ? (
        <div className="flex items-center gap-3 pt-1">
          <img
            src={safePreview}
            alt={label}
            referrerPolicy="no-referrer"
            className={previewClassName}
          />
          <span className="text-xs text-slate-500">Pratinjau gambar aktif</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
          <ImageIcon className="w-4 h-4" />
          <span>Belum ada gambar dipilih</span>
        </div>
      )}
    </div>
  );
};
