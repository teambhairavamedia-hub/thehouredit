'use client';

import { useState } from 'react';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTACT_EMAIL = 'thehouredit.office@gmail.com';

/**
 * Short contact form. Deliberately not built on the vanilla booking engine —
 * that machinery exists for a five-step flow with resumable state; this is four
 * fields and a submit.
 *
 * Posts to /api/contact, which writes to Supabase. If Supabase is not configured
 * the route answers 503 and the error surfaces here — nothing here ever claims a
 * message was received when it was not.
 */
export default function ContactForm() {
  const [values, setValues] = useState({ name: '', email: '', phone: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('');

  function update(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  function validate() {
    const next = {};
    if (!values.name.trim()) next.name = 'We need a name to address you by.';
    if (!values.email.trim()) {
      next.email = 'We need an email to reply to.';
    } else if (!EMAIL.test(values.email.trim())) {
      next.email = 'That email address looks incomplete.';
    }
    if (!values.message.trim()) next.message = 'Tell us a little about what you need.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === 'sending') return;
    if (!validate()) return;

    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          message: values.message.trim(),
        }),
      });

      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      setStatus('sent');
    } catch {
      setStatus('error');
      setErrorMsg(`That didn't send. Try again, or email us at ${CONTACT_EMAIL}.`);
    }
  }

  if (status === 'sent') {
    return (
      <div className="contact-sent" role="status">
        <span className="editorial-label">Message sent</span>
        <h2 className="page-section__title mt-sm">Thank you - we&apos;ll be in touch.</h2>
        <p className="mt-md">
          A person reads every message that comes through here. We&apos;ll reply to{' '}
          {values.email} as soon as we can.
        </p>
        <div className="mt-xl">
          <a href="/" className="btn btn-secondary">Return home</a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label className="field-label" htmlFor="name">Name</label>
        <input
          type="text"
          id="name"
          className={errors.name ? 'minimal-input has-error' : 'minimal-input'}
          autoComplete="name"
          placeholder="Your name"
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={errors.name ? 'error-name' : undefined}
        />
        {errors.name ? <p className="field-error" id="error-name" role="alert">{errors.name}</p> : null}
      </div>

      <div className="form-row mt-md">
        <div className="form-group flex-1">
          <label className="field-label" htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            className={errors.email ? 'minimal-input has-error' : 'minimal-input'}
            autoComplete="email"
            inputMode="email"
            placeholder="hello@example.com"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'error-email' : undefined}
          />
          {errors.email ? <p className="field-error" id="error-email" role="alert">{errors.email}</p> : null}
        </div>

        <div className="form-group flex-1">
          <label className="field-label" htmlFor="phone">
            Phone <span className="field-optional">optional</span>
          </label>
          <input
            type="tel"
            id="phone"
            className="minimal-input"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+91"
            value={values.phone}
            onChange={(e) => update('phone', e.target.value)}
          />
        </div>
      </div>

      <div className="form-group mt-lg">
        <label className="field-label" htmlFor="message">What can we help with?</label>
        <textarea
          id="message"
          className={errors.message ? 'minimal-input has-error' : 'minimal-input'}
          rows={4}
          placeholder="A question, an idea, or something you're planning."
          value={values.message}
          onChange={(e) => update('message', e.target.value)}
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={errors.message ? 'error-message' : undefined}
        ></textarea>
        {errors.message ? <p className="field-error" id="error-message" role="alert">{errors.message}</p> : null}
      </div>

      <div className="contact-form__actions">
        <button
          type="submit"
          className="btn btn-primary"
          aria-disabled={status === 'sending' ? 'true' : undefined}
        >
          {status === 'sending' ? 'Sending…' : 'Send message →'}
        </button>
        {status === 'error' ? (
          <span className="contact-status" role="alert">{errorMsg}</span>
        ) : null}
      </div>

      <p className="contact-note">
        We&apos;ll only use these details to reply to this message.
      </p>
    </form>
  );
}
