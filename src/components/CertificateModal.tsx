import { useEffect, useState } from "react"
import { ArrowUpRight, Award } from "lucide-react"
import type { Certification } from "../data/certifications"
import ModalShell from "./ModalShell"

interface CertificateModalProps {
  cert: Certification | null
  onClose: () => void
}

export default function CertificateModal({ cert, onClose }: CertificateModalProps) {
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [cert?.id])

  return (
    <ModalShell
      open={Boolean(cert)}
      onClose={onClose}
      title={cert ? cert.title : "Certificate"}
      description={cert ? `${cert.issuer} · ${cert.year}` : undefined}
    >
      {cert && (
        <div>
          <div
            style={{
              aspectRatio: "16 / 10",
              width: "100%",
              borderRadius: "12px",
              border: "1px solid var(--line)",
              background: "var(--surface-muted)",
              overflow: "hidden",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {!imgError ? (
              <img
                src={cert.image}
                alt={cert.title}
                className="w-full h-full object-contain"
                onError={() => setImgError(true)}
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: "24px",
                  gap: "10px",
                  color: "var(--ink-muted)",
                }}
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                    background: "var(--surface)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--ink)",
                  }}
                >
                  <Award size={22} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  {cert.issuer} · {cert.year}
                </span>
                <strong style={{ fontSize: "15px", color: "var(--ink)", maxWidth: "36ch" }}>
                  {cert.title}
                </strong>
                <span style={{ fontSize: "11.5px", opacity: 0.75 }}>
                  public{cert.image}
                </span>
              </div>
            )}
          </div>

          <p
            style={{
              fontSize: "14.5px",
              lineHeight: 1.65,
              color: "var(--ink)",
              marginBottom: "18px",
            }}
          >
            {cert.description}
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: cert.credentialUrl ? "20px" : "0",
            }}
          >
            {cert.skills.map((skill) => (
              <span
                key={skill}
                style={{
                  padding: "5px 11px",
                  borderRadius: "999px",
                  border: "1px solid var(--line)",
                  background: "var(--surface-muted)",
                  fontSize: "12.5px",
                  color: "var(--ink)",
                }}
              >
                {skill}
              </span>
            ))}
          </div>

          {cert.credentialUrl && (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button primary"
            >
              <span>Verify Credential</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </ModalShell>
  )
}
