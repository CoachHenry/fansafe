"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <div className="navbar bg-base-100 shadow-lg">
      <div className="container mx-auto">
        <div className="flex-1">
          <Link href="/" className="btn btn-ghost normal-case text-xl">
            <span className="text-primary font-bold">Fan</span>
            <span>Safe</span>
          </Link>
        </div>
        <div className="flex-none">
          <ul className="menu menu-horizontal px-1">
            <li>
              <Link
                href="/"
                className={isActive("/") ? "active" : ""}
              >
                Create Listing
              </Link>
            </li>
            <li>
              <Link
                href="/listings"
                className={isActive("/listings") ? "active" : ""}
              >
                Browse Listings
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
