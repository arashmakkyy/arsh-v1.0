import { FileDropzone } from "../../components/arsh/components/file-dropzone";

export function FileDropzoneDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <FileDropzone accept="image/*,.pdf" maxFiles={4} note="Up to 4 files, 10 MB each" />
        </div>
      </div>
    </div>
  );
}
