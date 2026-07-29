function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M14 44C14 44 22 44 26 36C30 28 22 24 26 18C29.5 12.8 38 14 42 20" fill="none" />
      <circle cx="14" cy="44" r="3.2" fill="currentColor" stroke="none" />
      <circle cx="26" cy="24" r="3.2" fill="currentColor" stroke="none" />
      <circle cx="46" cy="21" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default Logo;
