import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField, INPUT_CLASSES, INPUT_ERROR_CLASSES } from '../components/common/FormField';

const TOPICS = [
  'General inquiry',
  'Complaint follow-up',
  'NGO partnership',
  'Municipal onboarding',
  'Technical feedback',
];

const INITIAL_FORM = {
  name: '',
  contact: '',
  topic: 'General inquiry',
  message: '',
};

/**
 * Contact Page (Module 1) with validated civic support form (demo confirmation state).
 */
export function ContactPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    const contact = form.contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const isMobile = /^\d{10}$/.test(contact.replace(/\D/g, ''));
    if (!contact || (!isEmail && !isMobile)) {
      nextErrors.contact = 'Enter a valid email address or 10-digit mobile number.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please write at least 10 characters describing your message.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitted(true);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 max-w-2xl">
        <p className="text-xs font-semibold text-[#0F766E]">Contact &amp; Support</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] headline-balance">
          Get in Touch with CleanConnect
        </h1>
        <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
          Reach out for help with a complaint, ward coordination, or NGO cleanliness partnerships.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <Card
            title="Send a Message"
            subtitle="Demo contact form — messages are validated locally and not emailed to a live server yet."
          >
            {submitted ? (
              <div className="py-6 space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E]">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Message recorded (Demo)
                  </h2>
                  <p className="text-sm text-[#475569] max-w-md mx-auto">
                    Thank you, <span className="font-medium text-[#0F172A]">{form.name}</span>. Your
                    inquiry regarding <strong>{form.topic}</strong> has been validated in this
                    frontend preview.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setForm(INITIAL_FORM);
                    setSubmitted(false);
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    id="contact-name"
                    label="Full Name"
                    required
                    error={errors.name}
                  >
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Your full name"
                      className={`${INPUT_CLASSES} ${errors.name ? INPUT_ERROR_CLASSES : ''}`}
                      aria-invalid={Boolean(errors.name)}
                    />
                  </FormField>

                  <FormField
                    id="contact-info"
                    label="Email or Mobile Number"
                    required
                    error={errors.contact}
                  >
                    <input
                      id="contact-info"
                      type="text"
                      value={form.contact}
                      onChange={(e) => updateField('contact', e.target.value)}
                      placeholder="name@example.com or 10 digits"
                      className={`${INPUT_CLASSES} ${errors.contact ? INPUT_ERROR_CLASSES : ''}`}
                      aria-invalid={Boolean(errors.contact)}
                    />
                  </FormField>
                </div>

                <FormField id="contact-topic" label="Topic" required>
                  <select
                    id="contact-topic"
                    value={form.topic}
                    onChange={(e) => updateField('topic', e.target.value)}
                    className={INPUT_CLASSES}
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  id="contact-message"
                  label="Message"
                  required
                  helper="Share relevant details (or a Tracking ID like CC-2026-0002)."
                  error={errors.message}
                >
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    placeholder="How can our team help?"
                    className={`${INPUT_CLASSES} min-h-[112px] resize-y ${
                      errors.message ? INPUT_ERROR_CLASSES : ''
                    }`}
                    aria-invalid={Boolean(errors.message)}
                  />
                </FormField>

                <Button type="submit" size="lg">
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Submit Message
                </Button>
              </form>
            )}
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card title="Support Desk Details" subtitle="Illustrative municipal office information">
            <ul className="space-y-4 text-sm text-[#475569]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#0F172A]">Civic Sanitation Desk</p>
                  <p className="text-xs mt-0.5">Municipal Ward Office, Sector 4 (Sample Address)</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#0F172A]">Helpline (Demo)</p>
                  <p className="text-xs font-mono mt-0.5 tabular-nums">1800-000-2026</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#0F172A]">Email</p>
                  <p className="text-xs mt-0.5">support@cleanconnect.example</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#0F172A]">Hours</p>
                  <p className="text-xs mt-0.5">Monday – Saturday · 09:00 – 18:00</p>
                </div>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
