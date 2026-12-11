
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navigation() {
  const pathname = usePathname();

  return (
    <header className="header">
      <Link href="/" className="logo">
        <span className="logo-icon">Z</span>
        Zen Money
      </Link>

      <nav className="navigation">
        <Link
          href="/"
          className={pathname === "/" ? "nav-link active" : "nav-link"}
        >
          Overview
        </Link>

        <Link
          href="/add"
          className={pathname === "/add" ? "nav-link active" : "nav-link"}
        >
          Add transaction
        </Link>
      </nav>
    </header>
  );
}
