import { useRef } from "react";
import type { PointerEvent } from "react";
import "./PhotoFrames.css";
import { getFrameSrc } from "../templates/frameCatalog";
import type { FrameTemplate } from "../templates/frameCatalog";

export type PhotoPosition = { x: number; y: number };

export type PhotoFrameProps = {
  template: FrameTemplate;
  photos: string[];
  positions: PhotoPosition[];
  filterCss: string;
  onPositionChange: (index: number, position: PhotoPosition) => void;
  onReplace: (index: number) => void;
};

export function PhotoFrame({
  template,
  photos,
  positions,
  filterCss,
  onPositionChange,
  onReplace,
}: PhotoFrameProps) {
  const drag = useRef<{
    index: number;
    pointerId: number;
    startX: number;
    startY: number;
    cropX: number;
    cropY: number;
    overflowX: number;
    overflowY: number;
  } | null>(null);
  const didDrag = useRef(false);

  const startDrag = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    const photo = photos[index];
    const image = event.currentTarget.querySelector("img");
    if (!photo || !image?.naturalWidth || !image.naturalHeight) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const scale = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    const current = positions[index] ?? { x: 50, y: 50 };
    drag.current = {
      index,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      cropX: current.x,
      cropY: current.y,
      overflowX: image.naturalWidth * scale - rect.width,
      overflowY: image.naturalHeight * scale - rect.height,
    };
    didDrag.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const movePhoto = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (Math.abs(dx) + Math.abs(dy) > 2) didDrag.current = true;
    if (!didDrag.current) return;

    const x = current.overflowX > 0
      ? Math.max(0, Math.min(100, current.cropX - (dx / current.overflowX) * 100))
      : 50;
    const y = current.overflowY > 0
      ? Math.max(0, Math.min(100, current.cropY - (dy / current.overflowY) * 100))
      : 50;
    onPositionChange(current.index, { x, y });
  };

  const finishDrag = () => {
    drag.current = null;
  };

  return (
    <div
      id="active-photo-frame"
      className="asset-frame-preview"
      style={{ aspectRatio: `${template.width} / ${template.height}`, backgroundColor: template.accent }}
    >
      <div className="asset-frame-slots">
        {template.slots.map((slot, index) => {
          const position = positions[index] ?? { x: 50, y: 50 };
          const src = photos[index];
          return (
            <button
              key={`${template.id}-${index}`}
              className={`asset-photo-slot${src ? " has-photo" : ""}`}
              data-photo-index={index}
              // Extend each photo slightly underneath the PNG border to prevent
              // hairline transparent seams in both the preview and canvas export.
              style={{
                left: `calc(${slot.x}% - 0.35%)`,
                top: `calc(${slot.y}% - 0.35%)`,
                width: `calc(${slot.width}% + 0.7%)`,
                height: `calc(${slot.height}% + 0.7%)`,
              }}
              onClick={() => {
                if (didDrag.current) {
                  didDrag.current = false;
                  return;
                }
                onReplace(index);
              }}
              onPointerDown={(event) => startDrag(event, index)}
              onPointerMove={movePhoto}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              title={src ? "Drag to adjust · click to replace" : `Add photo ${index + 1}`}
              aria-label={src ? `Adjust or replace photo ${index + 1}` : `Add photo ${index + 1}`}
            >
              {src ? (
                <img
                  src={src}
                  alt={`Photo ${index + 1}`}
                  draggable={false}
                  style={{ objectPosition: `${position.x}% ${position.y}%`, filter: filterCss }}
                />
              ) : (
                <span>＋</span>
              )}
            </button>
          );
        })}
      </div>
      <img className="asset-frame-overlay" src={getFrameSrc(template)} alt="" draggable={false} />
    </div>
  );
}
