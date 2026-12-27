import { FileUpload } from "../../components/arsh/blocks/file-upload";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function FileUploadDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background p-6">
      <div className="w-full max-w-xl">
        <FileUpload
          accept="image/*,.pdf,.zip"
          maxSize={10 * 1024 * 1024}
          label="Upload project files"
          description="Drop images, PDFs, or archives here, or browse from your device."
          onUpload={async (_file, { onProgress }) => {
            for (const percent of [20, 45, 70, 100]) {
              await wait(140);
              onProgress(percent);
            }
          }}
        />
      </div>
    </div>
  );
}
