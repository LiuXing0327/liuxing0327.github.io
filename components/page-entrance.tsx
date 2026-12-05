"use client";

import { usePathname } from "next/navigation";

export function PageEntrance() {
  const pathname = usePathname();

  return (
    <div className="page-entrance" aria-hidden="true">
      <svg
        key={pathname}
        className="page-entrance-silk"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <path
          className="silk-path silk-path-primary"
          d="M 1320 72 C 1120 108, 1020 330, 760 430 C 590 494, 430 468, 300 620"
        />
        <path
          className="silk-path silk-path-secondary"
          d="M 1320 72 C 1160 190, 1038 300, 860 388 C 700 466, 520 530, 300 620"
        />
        <circle className="silk-tip" cx="300" cy="620" r="3" />
      </svg>
    </div>
  );
}
