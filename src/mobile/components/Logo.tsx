import React from 'react';
export default function Logo({ className = "w-10 h-10", style }: { className?: string, style?: React.CSSProperties }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      {/* Main planet circle */}
      <circle cx="50" cy="50" r="28" fill="none" stroke="#00C9A7" strokeWidth="5"/>
      {/* Planet core */}
      <circle cx="50" cy="50" r="11" fill="#00C9A7" opacity="0.7"/>
      {/* Orbit ring */}
      <ellipse 
        cx="50" cy="50" rx="46" ry="17" 
        fill="none" stroke="#00C9A7" strokeWidth="4" opacity="0.7"
        transform="rotate(-30 50 50)"
      />
      {/* Accent dot */}
      <circle cx="82" cy="28" r="6" fill="#00C9A7"/>
    </svg>
  );
}