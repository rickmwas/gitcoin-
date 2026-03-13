export function GitcoinLogo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      {...props}
    >
      <defs>
        <linearGradient
          id="gitcoin-gradient"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" style={{ stopColor: "hsl(var(--accent))" }} />
          <stop offset="100%" style={{ stopColor: "hsl(var(--primary))" }} />
        </linearGradient>
      </defs>
      <path
        fill="url(#gitcoin-gradient)"
        d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24Zm0 192a88 88 0 1 1 88-88a88.1 88.1 0 0 1-88 88Z"
      />
      <path
        fill="url(#gitcoin-gradient)"
        d="M152 104h-48a8 8 0 0 0 0 16h16v32h-16a8 8 0 0 0 0 16h48a8 8 0 0 0 0-16h-16v-32h16a8 8 0 0 0 0-16Z"
      />
    </svg>
  );
}
