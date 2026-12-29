import Link from "next/link"
import { notFound } from "next/navigation"

import { updateStatus } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { requireAdminUser } from "@/lib/admin-auth"
import { getEnquiry, STATUS_LABELS, STATUSES } from "@/lib/enquiries"
import { canChangeStatus } from "@/lib/roles"

import { AdminHeader } from "../../admin-header"
import { StatusBadge, StatusChange } from "../../status-badge"

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Lisbon" })

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdminUser()
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id < 1) notFound()
  const e = await getEnquiry(id)
  if (!e) notFound()

  return (
    <>
      <AdminHeader user={user} />
      <Link href="/admin" className="text-sm text-muted-foreground hover:underline">
        ← All enquiries
      </Link>
      <article className="mt-4 flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{e.name}</h1>
          <StatusBadge status={e.status} />
          <StatusChange enquiry={e} />
        </div>
        <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Email</dt>
          <dd>
            <a href={`mailto:${e.email}`} className="underline-offset-4 hover:underline">
              {e.email}
            </a>
          </dd>
          <dt className="text-muted-foreground">Service</dt>
          <dd>{e.service ?? "General"}</dd>
          <dt className="text-muted-foreground">Language</dt>
          <dd>{e.language}</dd>
          <dt className="text-muted-foreground">Received</dt>
          <dd>{date.format(e.createdAt)}</dd>
        </dl>
        <p className="rounded-md border border-border p-4 whitespace-pre-wrap">{e.message}</p>

        {canChangeStatus(user.role) ? (
          <form action={updateStatus} className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="id" value={e.id} />
            <label htmlFor="status" className="text-sm">
              Status
            </label>
            <select
              id="status"
              name="status"
              key={e.status}
              defaultValue={e.status}
              className="h-9 rounded-sm border border-input bg-transparent px-3 text-sm pointer-coarse:h-11 pointer-coarse:text-base"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <Button type="submit" size="sm" className="pointer-coarse:h-11">
              Save
            </Button>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">Your role can read the enquiries. It cannot change them.</p>
        )}
      </article>
    </>
  )
}
