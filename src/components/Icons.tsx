// Simple inline icons, so they show on every device (emoji fonts aren't always installed).
type Props = { size?: string };

const base = (size = "1.2em") => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  "aria-hidden": true as const,
  focusable: false as const,
});

export function ShieldIcon({ size }: Props) {
  return (
    <svg {...base(size)} fill="currentColor">
      <path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4-6.3 6.3Z" />
    </svg>
  );
}

export function StopIcon({ size }: Props) {
  return (
    <svg {...base(size)} fill="currentColor">
      <path d="M8.3 2h7.4L22 8.3v7.4L15.7 22H8.3L2 15.7V8.3L8.3 2Zm-.2 5.5L6.6 9 9.6 12l-3 3 1.5 1.5 3-3 3 3 1.4-1.5-3-3 3-3-1.4-1.5-3 3-3-3Z" />
    </svg>
  );
}

export function WarnIcon({ size }: Props) {
  return (
    <svg {...base(size)} fill="currentColor">
      <path d="M12 2 1 21h22L12 2Zm1 15h-2v-2h2v2Zm0-4h-2V9h2v4Z" />
    </svg>
  );
}

export function InfoIcon({ size }: Props) {
  return (
    <svg {...base(size)} fill="currentColor">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z" />
    </svg>
  );
}

export function CheckIcon({ size }: Props) {
  return (
    <svg {...base(size)} fill="currentColor">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.5 14.5-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7Z" />
    </svg>
  );
}
