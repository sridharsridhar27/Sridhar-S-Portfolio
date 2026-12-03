import Link from "next/link";

/**
 * Button
 * variant "primary": Electric Black fill; a terracotta layer rises from the bottom on hover/focus.
 * variant "link":    text with an underline that exits right and redraws in terracotta from the left.
 * size "md" (default) or "sm" (primary only, e.g. in the navbar).
 * Hash links (#projects) and external URLs render a plain <a>.
 */
export default function Button({ href, variant = "primary", size = "md", className = "", children, ...props }) {
  // Internal routes use Next.js Link; hash links (Lenis smooth scroll) and external URLs use <a>
  const Tag = href?.startsWith("/") ? Link : "a";

  if (variant === "link") {
    return (
      <Tag
        href={href}
        className={`group relative inline-flex min-h-11 items-center text-base font-medium text-electric ${className}`}
        {...props}
      >
        <span className="relative">
          {children}
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 left-0 h-px w-full origin-right bg-electric transition-transform duration-500 ease-expo group-hover:scale-x-0 group-focus-visible:scale-x-0"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-terracotta-deep transition-transform delay-150 duration-500 ease-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
          />
        </span>
      </Tag>
    );
  }

  return (
    <Tag
      href={href}
      className={`group relative inline-flex ${size === "sm" ? "min-h-10 px-5 text-sm" : "min-h-12 px-7 text-base"} items-center justify-center overflow-hidden rounded-base bg-electric font-medium text-ivory transition-colors duration-500 ease-expo hover:text-electric focus-visible:text-electric ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-bottom scale-y-0 bg-terracotta transition-transform duration-500 ease-expo group-hover:scale-y-100 group-focus-visible:scale-y-100"
      />
      <span className="relative">{children}</span>
    </Tag>
  );
}
