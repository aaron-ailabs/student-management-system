"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

function getBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean)
  const crumbs: Array<{ label: string; href: string }> = []

  let path = ""
  for (const segment of segments) {
    path += `/${segment}`
    // Check if segment is a UUID (student detail page)
    const isUuid = /^[0-9a-f]{8}-/.test(segment)
    crumbs.push({
      label: isUuid
        ? "Student Profile"
        : segment.charAt(0).toUpperCase() + segment.slice(1),
      href: path,
    })
  }

  return crumbs
}

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Dashboard"
  if (pathname === "/sync") return "Sync Management"
  if (pathname.startsWith("/students/")) return "Student Profile"
  return "ISMS"
}

export function Header() {
  const pathname = usePathname()
  const crumbs = getBreadcrumbs(pathname)
  const title = getPageTitle(pathname)

  return (
    <header className="border-b border-border bg-card px-6 py-4">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-1">
        <ol className="flex items-center gap-1 text-sm text-muted-foreground">
          {crumbs.map((crumb, i) => (
            <li key={crumb.href} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              {i === crumbs.length - 1 ? (
                <span className="text-foreground">{crumb.label}</span>
              ) : (
                <Link
                  href={crumb.href}
                  className="transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
    </header>
  )
}
