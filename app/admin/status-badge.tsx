import { Badge } from "@/components/ui/badge"
import { statusChangeDateText, statusChangeText, type Enquiry, type EnquiryStatus } from "@/lib/enquiries"

const VARIANT = {
  new: "tint",
  read: "secondary",
  answered: "success",
  archived: "outline",
} as const

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <Badge variant={VARIANT[status]}>{status}</Badge>
}

/** The last change of the status (JAM-676). Nothing when the status never changed. */
export function StatusChange({
  enquiry,
  dateOnly = false,
}: {
  enquiry: Pick<Enquiry, "statusChangedAt" | "statusChangedBy">
  dateOnly?: boolean
}) {
  const text = dateOnly ? statusChangeDateText(enquiry) : statusChangeText(enquiry)
  return text ? <span className="text-xs text-muted-foreground">{text}</span> : null
}
