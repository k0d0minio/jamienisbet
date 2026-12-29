import Link from "next/link"

import { logout } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import type { AdminUser } from "@/lib/admin-session"

export function AdminHeader({ user, heading = false }: { user: AdminUser; heading?: boolean }) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
      {heading ? (
        <h1 className="text-lg font-semibold">Enquiries</h1>
      ) : (
        <Link href="/admin" className="text-lg font-semibold">
          Enquiries
        </Link>
      )}
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span>
          {user.email} · <span data-testid="role">{user.role}</span>
        </span>
        <form action={logout}>
          <Button type="submit" variant="outline" size="sm" className="pointer-coarse:h-11">
            Log out
          </Button>
        </form>
      </div>
    </header>
  )
}
