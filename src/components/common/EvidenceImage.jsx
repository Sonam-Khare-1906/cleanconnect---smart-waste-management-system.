import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

/**
 * EvidenceImage component with graceful fallback container.
 * Ensures no broken image icon ever appears if a local asset or future URL fails.
 */
export function EvidenceImage({ src, alt, className = 'w-full h-32' }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-500 p-3 text-center ${className}`}
        role="img"
        aria-label={alt || 'Evidence photo preview unavailable'}
      >
        <ImageIcon className="w-5 h-5 mb-1 text-slate-400" aria-hidden="true" />
        <span className="text-xs leading-tight">Evidence preview</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`rounded-lg object-cover border border-slate-200 bg-slate-100 ${className}`}
    />
  );
}
