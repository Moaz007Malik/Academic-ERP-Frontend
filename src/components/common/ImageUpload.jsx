import { useRef, useState } from 'react';
import api from '../../services/api';

const MAX_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

/**
 * Reusable image upload control. Uploads directly to Cloudinary via the backend's
 * generic /admin/uploads/image endpoint and stores only the returned URL.
 *
 * @param {object} props
 * @param {{url?: string, publicId?: string}} [props.value]
 * @param {(value: {url: string, publicId: string} | null) => void} props.onChange
 * @param {string} [props.label]
 */
export default function ImageUpload({ value, onChange, label = 'Photo' }) {
  const [preview, setPreview] = useState(value?.url || '');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const pickFile = () => inputRef.current?.click();

  const handleFile = async (file) => {
    if (!file) return;
    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPG, PNG, or WEBP images are allowed');
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Image must be under ${MAX_SIZE_MB}MB`);
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/admin/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      const uploaded = { url: res.data.data.url, publicId: res.data.data.publicId };
      setPreview(uploaded.url);
      onChange(uploaded);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
      setPreview(value?.url || '');
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localPreview);
    }
  };

  const remove = async () => {
    setError('');
    setPreview('');
    onChange(null);
    if (value?.publicId) {
      try {
        await api.delete(`/admin/uploads/image/${value.publicId}`);
      } catch {
        // best-effort cleanup — the reference is already cleared from the form either way
      }
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
          {preview ? (
            <img src={preview} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-gray-400">No image</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={pickFile}
              disabled={uploading}
              className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700 transition-colors hover:bg-orange-100 disabled:opacity-50"
            >
              {preview ? 'Replace' : 'Upload'} image
            </button>
            {preview && !uploading && (
              <button
                type="button"
                onClick={remove}
                className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
              >
                Remove
              </button>
            )}
          </div>
          {uploading && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-orange-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
