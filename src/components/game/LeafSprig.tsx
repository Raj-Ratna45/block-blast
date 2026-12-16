export function LeafSprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true" className={className}>
      <path d="M1 68C14 45 40 27 76 20 59 42 35 60 1 68Z" fill="#2f9c70" />
      <path d="M16 70C38 52 68 40 104 38 86 58 57 70 16 70Z" fill="#1d7454" />
      <path d="M0 45C9 26 33 13 64 9 50 30 28 44 0 45Z" fill="#43b98a" />
      <path
        d="M1 68C14 45 40 27 76 20M16 70C38 52 68 40 104 38M0 45C9 26 33 13 64 9"
        stroke="#0a3b2a"
        strokeOpacity="0.35"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}
