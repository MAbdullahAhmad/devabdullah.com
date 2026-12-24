'use client';

import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import { sendMessage } from '@/app/contact/actions';
import {
  CONTACT_REASONS,
  initialContactState,
  type ContactField,
} from '@/lib/contact';

export function ContactForm() {
  const [state, action, pending] = useActionState(
    sendMessage,
    initialContactState,
  );
  const form = useRef<HTMLFormElement>(null);
  const started = useRef<HTMLInputElement>(null);

  // Stamp when the form became usable (read by the fill-time spam check).
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);
  useEffect(() => {
    const first = state.errors && Object.keys(state.errors)[0];
    if (first)
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  if (state.status === 'success')
    return (
      <div className="notice good" role="status">
        <h3>Sent.</h3>
        <p>{state.message ?? 'Thanks. Your message is on its way.'}</p>
      </div>
    );

  const field = (name: ContactField, label: string, control: ReactNode) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {control}
      {state.errors?.[name]?.[0] && (
        <p className="err" id={`${name}-err`}>
          {state.errors[name][0]}
        </p>
      )}
    </div>
  );
  const props = (name: ContactField) => ({
    id: name,
    name,
    defaultValue: state.values?.[name] ?? '',
    ...(state.errors?.[name] && {
      'aria-invalid': true,
      'aria-describedby': `${name}-err`,
    }),
  });

  return (
    <form ref={form} action={action} className="form">
      {state.status === 'error' && (
        <div className="notice" role="alert">
          <p>{state.message}</p>
          {state.mailto && (
            <p style={{ marginTop: 8 }}>
              <a href={state.mailto}>Open it as an email, already filled in</a>
            </p>
          )}
        </div>
      )}
      <div className="two">
        {field(
          'name',
          'Your name',
          <input
            {...props('name')}
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
          />,
        )}
        {field(
          'email',
          'Email',
          <input
            {...props('email')}
            type="email"
            autoComplete="email"
            required
          />,
        )}
      </div>
      <div className="two">
        {field(
          'company',
          'Company, if there is one',
          <input
            {...props('company')}
            autoComplete="organization"
            maxLength={120}
          />,
        )}
        {field(
          'reason',
          'What is it about?',
          <select
            {...props('reason')}
            key={state.values?.reason}
            defaultValue={state.values?.reason || 'freelance'}
          >
            {Object.entries(CONTACT_REASONS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>,
        )}
      </div>
      {field(
        'message',
        'What happened, or what do you want to happen?',
        <textarea
          {...props('message')}
          rows={7}
          required
          minLength={20}
          maxLength={4000}
        />,
      )}
      <div aria-hidden="true" style={{ position: 'absolute', left: -9999 }}>
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={started} type="hidden" name="startedAt" />
      <div>
        <button className="btn go" disabled={pending}>
          {pending ? 'Sending' : 'Send the message'}
        </button>
      </div>
    </form>
  );
}
