import type { CSSProperties, ReactNode, Ref } from "react";

export type AvatarUploadErrorCode = "type" | "size" | "decode" | "upload";

export interface AvatarUploadError {
  code: AvatarUploadErrorCode;
  message: string;
}

export interface AvatarUploadContext {
  report: (progress: number) => void;
  signal: AbortSignal;
  original: File;
}

export interface AvatarUploadHandle {
  open: () => void;
  selectFile: (file: File) => void;
}

export interface AvatarUploadLabels {
  adjustPhoto: string;
  adjustHint: string;
  uploadPhoto: string;
  replacePhoto: string;
  remove: string;
  savePhoto: string;
  cancel: string;
  cancelUpload: string;
  tryAgain: string;
  discard: string;
  zoom: string;
  zoomIn: string;
  zoomOut: string;
  uploading: string;
  photoUpdated: string;
  photoRemoved: string;
  changePhoto: string;
  uploadProfilePhoto: string;
  cropArea: (zoomPercent: number) => string;
}

export const DEFAULT_LABELS: AvatarUploadLabels = {
  adjustPhoto: "Adjust photo",
  adjustHint: "Drag to reposition. Scroll or pinch to zoom.",
  uploadPhoto: "Upload photo",
  replacePhoto: "Replace photo",
  remove: "Remove",
  savePhoto: "Save photo",
  cancel: "Cancel",
  cancelUpload: "Cancel upload",
  tryAgain: "Try again",
  discard: "Discard",
  zoom: "Zoom",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  uploading: "Uploading",
  photoUpdated: "Photo updated",
  photoRemoved: "Photo removed",
  changePhoto: "Change profile photo",
  uploadProfilePhoto: "Upload profile photo",
  cropArea: (zoomPercent) =>
    `Crop area, zoom ${zoomPercent}%. Drag or use the arrow keys to move the photo, plus and minus to zoom, Enter to save, Escape to cancel.`,
};

export interface AvatarUploadProps {
  /** Person's name, used for the initials fallback. */
  name: string;
  /** Current photo URL. Changing it replaces the shown photo. */
  src?: string;
  onUpload: (image: Blob, context: AvatarUploadContext) => Promise<string | void>;
  onRemove?: () => void;
  onError?: (error: AvatarUploadError) => void;
  accept?: string[];
  maxSize?: number;
  /** Avatar diameter in px while not cropping. The crop circle is 184px. */
  size?: number;
  outputSize?: number;
  label?: string;
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  labels?: Partial<AvatarUploadLabels>;
  ref?: Ref<AvatarUploadHandle>;
}
