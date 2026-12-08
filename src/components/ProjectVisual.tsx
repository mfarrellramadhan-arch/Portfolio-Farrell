import { asset } from "../lib/asset"
import type { ProjectImage } from "../data/projects"

export function projectViewCount(
  images: ProjectImage[] | undefined,
  image?: string,
) {
  return images?.length ?? (image ? 1 : 0)
}

export default function ProjectVisual({
  kind,
  images = [],
  image,
  title = "Selected project",
  viewIndex = 0,
  priority = false,
  /** Legacy single-image support for older project entries. */
}: {
  kind: string
  images?: ProjectImage[]
  image?: string
  title?: string
  viewIndex?: number
  priority?: boolean
}) {
  const previews = images.length
    ? images
    : image
      ? [
          {
            src: image,
            alt: title,
            label: "Preview",
            width: 1600,
            height: 1000,
          },
        ]
      : []
  const activeImage = previews[viewIndex]

  return (
    <div className={`project-visual visual-${kind}`} aria-hidden="true">
      {activeImage && (
        <img
          className="project-preview-image"
          src={asset(activeImage.src)}
          alt=""
          width={activeImage.width}
          height={activeImage.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
        />
      )}
    </div>
  )
}
