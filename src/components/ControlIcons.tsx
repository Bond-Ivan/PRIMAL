import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function ChevronIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="m5 9 7 7 7-7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SoundIcon({
  active = true,
  ...props
}: IconProps & { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M3.5 9v6h3.4l4.4 3.4V5.6L6.9 9H3.5Z" fill="currentColor" />
      {active ? (
        <>
          <path
            d="M14.1 8.2a5.5 5.5 0 0 1 0 7.6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M17 5.3a9.6 9.6 0 0 1 0 13.4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="m15 9 5 6m0-6-5 6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function GearIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M10.1 2.7h3.8l.5 2.1c.6.2 1.1.4 1.6.7l1.9-1.1 2.7 2.7-1.1 1.9c.3.5.5 1 .7 1.6l2.1.5v3.8l-2.1.5c-.2.6-.4 1.1-.7 1.6l1.1 1.9-2.7 2.7-1.9-1.1c-.5.3-1 .5-1.6.7l-.5 2.1h-3.8l-.5-2.1c-.6-.2-1.1-.4-1.6-.7l-1.9 1.1-2.7-2.7 1.1-1.9c-.3-.5-.5-1-.7-1.6l-2.1-.5v-3.8l2.1-.5c.2-.6.4-1.1.7-1.6L3.4 7.1l2.7-2.7L8 5.5c.5-.3 1-.5 1.6-.7l.5-2.1Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="3.15"
        stroke="currentColor"
        strokeWidth="1.35"
      />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5 5 19 19M19 5 5 19"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MenuIcon({
  open = false,
  ...props
}: IconProps & { open?: boolean }) {
  return open ? (
    <CloseIcon {...props} />
  ) : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
