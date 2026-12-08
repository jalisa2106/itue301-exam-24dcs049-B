// Shared accessible UI primitives.
import { useEffect, useId, useRef } from 'react';
export const Button = ({ variant = '', type = 'button', ...p }) => <button type={type} className={`btn ${variant}`} {...p} />;
export function Input({ label, options, ...p }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {options
        ? <select id={id} {...p}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : <input id={id} {...p} />}
    </div>
  );
}
export const Card = ({ children }) => <article className="card stack">{children}</article>;
export const Badge = ({ tone = '', children }) => <span className={`badge ${tone}`}>{children}</span>;
export const Skeleton = () => <div role="status" aria-label="Loading" className="skeleton" />;
export const Toast = ({ message }) => message ? <div role="status" className="card toast">{message}</div> : null;
export const EmptyState = ({ message }) => <p className="card">{message}</p>;
export const ErrorState = ({ message }) => <p role="alert" className="card error">{message}</p>;
export function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { if (open) ref.current.showModal(); else ref.current.close(); }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title}>
      <h2>{title}</h2>{children}<Button onClick={onClose}>Close</Button>
    </dialog>
  );
}
