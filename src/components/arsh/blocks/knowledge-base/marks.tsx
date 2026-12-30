import { GoogleDrive2020Logo, NotionLogo } from "./brand-icons";
import type { SourceKind } from "./types";

function PdfMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#e2231a" d="M6.5 1.5h8.25L20.5 7.25V20a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 20V4a2.5 2.5 0 0 1 2.5-2.5z" />
      <path fill="#f59a95" d="M14.75 1.5v4.25c0 .83.67 1.5 1.5 1.5h4.25z" />
      <rect x="7.25" y="12.5" width="9.5" height="1.8" rx="0.9" fill="#fff" />
      <rect x="7.25" y="16" width="6.5" height="1.8" rx="0.9" fill="#fff" opacity="0.75" />
    </svg>
  );
}

function WebMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#b85a2b" />
      <path d="M16.4 8.3a5.4 5.4 0 1 0 0 7.4M12 12h6.5" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

function FileMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className="text-secondary">
      <path d="M14 2.5H7a2.5 2.5 0 0 0-2.5 2.5v14A2.5 2.5 0 0 0 7 21.5h10a2.5 2.5 0 0 0 2.5-2.5V7.5z" />
      <path d="M14 2.5v5h5.5M8.5 13h7M8.5 16.5h7" />
    </svg>
  );
}

export function SourceMark({ kind, size = 18 }: { kind: SourceKind; size?: number }) {
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      {kind === "pdf" ? <PdfMark size={size} />
        : kind === "notion" ? <NotionLogo size={size} className="text-foreground" />
        : kind === "drive" ? <GoogleDrive2020Logo size={size} />
        : kind === "web" ? <WebMark size={size} />
        : <FileMark size={size} />}
    </span>
  );
}

export const KIND_LABEL: Record<SourceKind, string> = {
  pdf: "PDF",
  notion: "Notion page",
  drive: "Google Drive doc",
  web: "Website crawl",
  file: "File",
};
