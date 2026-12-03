import { Badge } from "@/components/ui/badge"
import type { EnquiryStatus } from "@/lib/enquiries"

const VARIANT = {
  new: "tint",
  read: "secondary",
  answered: "success",
  archived: "outline",
} as const

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <Badge variant={VARIANT[status]}>{status}</Badge>
}
