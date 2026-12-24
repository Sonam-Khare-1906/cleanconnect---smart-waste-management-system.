import { useRef, useState } from 'react';
import { ImagePlus, LocateFixed, Send, X } from 'lucide-react';
import { WASTE_CATEGORIES } from '../../data/constants';
import { DEMO_FORM_DRAFT, SAMPLE_PHOTO_URLS } from '../../data/sampleComplaints';
import { formatBytes, validateComplaintForm, validatePhotoFile } from '../../utils/validation';
import { Button } from '../common/Button';
import { FormField, INPUT_CLASSES, INPUT_ERROR_CLASSES } from '../common/FormField';
import { EvidenceImage } from '../common/EvidenceImage';

/**
 * Citizen Waste Complaint Input Form (SRS FR-03)
 * Validates all required fields and photo MIME/size client-side while preserving user input.
 */
export function ComplaintForm({ formValues, onChange, onSubmit, isSubmitting }) {
  const fileInputRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [locateMessage, setLocateMessage] = useState('');

  const updateField = (field, value) => {
    onChange({ ...formValues, [field]: value });
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFillSample = () => {
    onChange({ ...DEMO_FORM_DRAFT });
    setErrors({});
    setLocateMessage('');
  };

  const handleAttachSamplePhoto = () => {
    updateField('photo', {
      name: 'lotus_lake_before.jpg',
      sizeBytes: 420 * 1024,
      url: SAMPLE_PHOTO_URLS.lake,
      isSample: true,
    });
  };

  const processSelectedFile = (file) => {
    const fileError = validatePhotoFile(file);
    if (fileError) {
      setErrors((prev) => ({ ...prev, photo: fileError }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateField('photo', {
        name: file.name,
        sizeBytes: file.size,
        url: typeof reader.result === 'string' ? reader.result : '',
        isSample: false,
      });
    };
    reader.onerror = () => {
      setErrors((prev) => ({
        ...prev,
        photo: 'Unable to read this file. Please try another JPG or PNG image.',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) processSelectedFile(file);
  };

  const handleLocate = () => {
    setLocateMessage('');
    if (!navigator.geolocation) {
      updateField('coordinates', '18.5204, 73.8567');
      setLocateMessage('Default sample coordinates filled.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(4);
        const lng = position.coords.longitude.toFixed(4);
        updateField('coordinates', `${lat}, ${lng}`);
        setLocateMessage('Coordinates captured from your device.');
      },
      () => {
        updateField('coordinates', '18.5204, 73.8567');
        setLocateMessage('Location unavailable; sample coordinates applied.');
      },
      { timeout: 5000 }
    );
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    const validationErrors = validateComplaintForm(formValues);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    onSubmit(formValues);
  };

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
      <div className="flex items-center justify-between gap-2 pb-1">
        <p className="text-xs text-[#475569]">
          All fields marked <span className="text-[#0F766E] font-medium">*</span> are required.
        </p>
        <Button variant="link" size="sm" onClick={handleFillSample} className="text-xs font-medium">
          Fill sample data
        </Button>
      </div>

      <FormField
        id="complaint-title"
        label="Complaint Title"
        required
        helper="Short summary of the waste issue (minimum 5 characters)."
        error={errors.title}
      >
        <input
          id="complaint-title"
          type="text"
          value={formValues.title}
          onChange={(e) => updateField('title', e.target.value)}
          placeholder="e.g., Garbage accumulated near community pond"
          className={`${INPUT_CLASSES} ${errors.title ? INPUT_ERROR_CLASSES : ''}`}
          aria-invalid={Boolean(errors.title)}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          id="waste-category"
          label="Waste Category"
          required
          helper="Routes the report to the right crew."
          error={errors.category}
        >
          <select
            id="waste-category"
            value={formValues.category}
            onChange={(e) => updateField('category', e.target.value)}
            className={`${INPUT_CLASSES} ${errors.category ? INPUT_ERROR_CLASSES : ''}`}
            aria-invalid={Boolean(errors.category)}
          >
            <option value="">Select category...</option>
            {WASTE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="gps-coordinates"
          label="GPS Coordinates"
          helper={locateMessage || 'Optional latitude, longitude.'}
          error={errors.coordinates}
        >
          <div className="flex gap-2">
            <input
              id="gps-coordinates"
              type="text"
              value={formValues.coordinates}
              onChange={(e) => updateField('coordinates', e.target.value)}
              placeholder="18.5204, 73.8567"
              className={`${INPUT_CLASSES} font-mono text-xs tabular-nums ${
                errors.coordinates ? INPUT_ERROR_CLASSES : ''
              }`}
              aria-invalid={Boolean(errors.coordinates)}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLocate}
              className="min-h-[40px] px-3"
              title="Use device location"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Locate</span>
            </Button>
          </div>
        </FormField>
      </div>

      <FormField
        id="street-address"
        label="Street Address / Landmark"
        required
        helper="Include ward number, street name, or nearby landmark for field staff."
        error={errors.address}
      >
        <input
          id="street-address"
          type="text"
          value={formValues.address}
          onChange={(e) => updateField('address', e.target.value)}
          placeholder="e.g., Near Lotus Lake Gate 2, Ward 14"
          className={`${INPUT_CLASSES} ${errors.address ? INPUT_ERROR_CLASSES : ''}`}
          aria-invalid={Boolean(errors.address)}
        />
      </FormField>

      <FormField
        id="problem-description"
        label="Problem Description"
        required
        helper="Clear details help authorities prioritize and assign equipment."
        error={errors.description}
      >
        <textarea
          id="problem-description"
          rows={3}
          value={formValues.description}
          onChange={(e) => updateField('description', e.target.value)}
          placeholder="Describe the type of waste, approximate volume, and any health or blocking hazards..."
          className={`${INPUT_CLASSES} min-h-[88px] resize-y ${
            errors.description ? INPUT_ERROR_CLASSES : ''
          }`}
          aria-invalid={Boolean(errors.description)}
        />
      </FormField>

      {/* Photo Upload Zone */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="before-photo-input" className="text-sm font-medium text-[#0F172A]">
            &ldquo;Before&rdquo; Evidence Photo{' '}
            <span className="text-[#0F766E]" aria-hidden="true">
              *
            </span>
          </label>
          <Button
            variant="link"
            size="sm"
            onClick={handleAttachSamplePhoto}
            className="text-xs font-medium"
          >
            Attach sample photo
          </Button>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors cursor-pointer ${
            isDragging
              ? 'border-[#0F766E] bg-[#F0FDFA]'
              : errors.photo
              ? 'border-red-400 bg-red-50/40'
              : 'border-slate-300 bg-slate-50 hover:border-[#0F766E] hover:bg-[#F0FDFA]/40'
          }`}
        >
          <ImagePlus className="w-5 h-5 text-[#0F766E] mb-1.5" aria-hidden="true" />
          <p className="text-xs font-medium text-[#0F172A]">
            Click to upload or drag &amp; drop photo
          </p>
          <p className="text-[11px] text-[#475569] mt-0.5">JPG or PNG only · Maximum 5 MB</p>
          <input
            ref={fileInputRef}
            id="before-photo-input"
            type="file"
            accept="image/jpeg,image/png"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processSelectedFile(file);
              e.target.value = '';
            }}
          />
        </div>

        {formValues.photo && (
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5">
            <EvidenceImage
              src={formValues.photo.url}
              alt={formValues.photo.name}
              className="h-12 w-16 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[#0F172A]">
                {formValues.photo.name}
              </p>
              <p className="text-[11px] text-[#475569] tabular-nums">
                {formatBytes(formValues.photo.sizeBytes)} · Validated (&lt;= 5 MB)
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => updateField('photo', null)}
              className="px-2.5"
              aria-label="Remove attached photo"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Remove</span>
            </Button>
          </div>
        )}

        {errors.photo ? (
          <p role="alert" className="text-xs font-medium text-red-700">
            {errors.photo}
          </p>
        ) : (
          <p className="text-xs text-[#475569]">
            Stored separately from municipal staff &ldquo;After&rdquo; completion photos.
          </p>
        )}
      </div>

      {/* Optional Phase 2 toggle */}
      <label className="flex items-start gap-2.5 rounded-lg bg-slate-50 border border-slate-200 p-3 cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(formValues.enableAiTag)}
          onChange={(e) => updateField('enableAiTag', e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F766E] accent-[#0F766E]"
        />
        <span className="text-xs text-[#0F172A] leading-relaxed">
          <span className="font-medium block">Enable Phase 2 Tag &amp; Priority Hint</span>
          <span className="text-[#475569]">
            Non-blocking 3s fallback. Your selected waste category always remains intact.
          </span>
        </span>
      </label>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        <Send className="w-4 h-4" aria-hidden="true" />
        {isSubmitting ? 'Submitting Complaint...' : 'Submit Complaint'}
      </Button>
    </form>
  );
}
