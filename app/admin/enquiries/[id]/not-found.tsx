import Link from "next/link"

import { requireAdminUser } from "@/lib/admin-auth"

import { AdminHeader } from "../../admin-header"

export default async function EnquiryNotFound() {
  const user = await requireAdminUser()

  return (
    <>
      <AdminHeader user={user} />
      <Link href="/admin" className="text-sm text-muted-foreground hover:underline">
        ← All enquiries
      </Link>
      <p className="mt-4">No enquiry with this number.</p>
    </>
  )
}
