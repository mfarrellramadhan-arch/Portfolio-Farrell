import { ArrowRight, ArrowUpRight } from "lucide-react"

export default function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
  ) : (
    <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
  )
}
