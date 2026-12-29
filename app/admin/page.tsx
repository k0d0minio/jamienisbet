import Link from "next/link";

import { requireAdminUser } from "@/lib/admin-auth";
import { listEnquiries } from "@/lib/enquiries";

import { AdminHeader } from "./admin-header";
import { StatusBadge, StatusChange } from "./status-badge";

const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Lisbon",
});

export default async function AdminPage() {
  const user = await requireAdminUser();
  const enquiries = await listEnquiries();

  return (
    <>
      <AdminHeader user={user} heading />
      {enquiries.length === 0 ? (
        <p className="text-muted-foreground">No enquiries yet.</p>
      ) : (
        <>
          <ul className="sm:hidden">
            {enquiries.map((e) => (
              <li key={e.id} className="border-b border-border py-3">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/admin/enquiries/${e.id}`}
                    className="min-w-0 break-words font-medium underline underline-offset-4"
                  >
                    {e.name}
                  </Link>
                  <div className="shrink-0">
                    <StatusBadge status={e.status} />
                  </div>
                </div>
                <div className="min-w-0 break-words">
                  <StatusChange enquiry={e} dateOnly />
                </div>
                <p className="mt-1 break-words text-xs text-muted-foreground">
                  {date.format(e.createdAt)} · {e.email}
                </p>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 font-medium">Received</th>
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Service</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((e) => (
                  <tr key={e.id} className="border-b border-border">
                    <td className="py-2 pr-4 whitespace-nowrap">
                      {date.format(e.createdAt)}
                    </td>
                    <td className="py-2 pr-4 whitespace-nowrap">
                      <Link
                        href={`/admin/enquiries/${e.id}`}
                        className="font-medium underline underline-offset-4"
                      >
                        {e.name}
                      </Link>
                    </td>
                    <td className="py-2 pr-4 whitespace-nowrap">{e.email}</td>
                    <td className="py-2 pr-4">{e.service ?? "General"}</td>
                    <td className="py-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <StatusBadge status={e.status} />
                        <StatusChange enquiry={e} dateOnly />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
