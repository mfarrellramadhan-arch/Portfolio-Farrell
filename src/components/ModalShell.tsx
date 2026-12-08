import { useEffect, type ReactNode } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { useLenis } from "lenis/react"
import { X } from "lucide-react"

interface ModalShellProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}

export default function ModalShell({
  open,
  onClose,
  title,
  description,
  actions,
  children,
}: ModalShellProps) {
  const lenis = useLenis()

  useEffect(() => {
    if (open) {
      lenis?.stop()
    } else {
      lenis?.start()
    }
    return () => {
      lenis?.start()
    }
  }, [lenis, open])

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <Dialog.Portal container={typeof document === "undefined" ? undefined : document.body}>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content className="modal-content" data-lenis-prevent>
          <header className="modal-head">
            <div>
              <Dialog.Title className="modal-title">{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="modal-description">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <div className="modal-actions">
              {actions}
              <Dialog.Close className="icon-button" aria-label="Close modal">
                <X size={18} />
              </Dialog.Close>
            </div>
          </header>
          <div className="modal-body" data-lenis-prevent>
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
