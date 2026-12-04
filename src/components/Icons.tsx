/** The khujo spark — six rounded spokes. */
export function Asterisk({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 3.4v17.2M4.55 7.7l14.9 8.6M19.45 7.7l-14.9 8.6" />
    </svg>
  );
}
