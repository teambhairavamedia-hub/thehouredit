'use client';

/**
 * Print / save. There is no server-side PDF here — the browser's own print
 * dialog offers "Save as PDF" on every platform we support, and the print
 * stylesheet in pages.css strips the site chrome so what comes out is the
 * document alone.
 */
export default function InvoiceActions({ backHref = '/account' }) {
  return (
    <div className="invoice-actions">
      <a href={backHref} className="btn btn-secondary">
        &larr; Back to Account
      </a>
      <button type="button" className="btn btn-primary" onClick={() => window.print()}>
        Print / Save as PDF
      </button>
    </div>
  );
}
