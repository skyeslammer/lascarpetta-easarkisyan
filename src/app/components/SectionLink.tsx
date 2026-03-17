"use client";

import Link from "next/link";
import { useState } from "react";

interface SectionLinkProps {
  selected?: boolean;
  href: string;
  children: React.ReactNode;
}

export default function SectionLink({ selected = false, href, children }: SectionLinkProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link href={href} passHref>
      <button
        className="flex flex-col gap-1 items-center overflow-hidden group relative cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >

        <span className="text-lg font-semibold transition-colors duration-200">
          {children}
        </span>

        <span 
          className="absolute bottom-0 left-0 h-0.5 transition-all duration-300 ease-in-out bg-[var(--accent1)]"
          style={{ 
            width: isHovered || selected ? '100%' : '0%',
            transform: isHovered || selected ? 'translateX(0)' : 'translateX(-100%)'
          }}
        />
      </button>
    </Link>
  );
}