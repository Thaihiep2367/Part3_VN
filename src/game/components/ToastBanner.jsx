import React from 'react';

export default function ToastBanner({ text, visible }) {
  return (
    <div className={`wf25d-toast-banner ${visible ? 'show' : ''}`} role="status" aria-live="polite">
      {text}
    </div>
  );
}
