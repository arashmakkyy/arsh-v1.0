import { ModelPicker } from "../../components/arsh/blocks/model-picker";

export function ModelPickerDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[472px] px-4 pt-[352px] pb-10">
        <a href="#" className="sr-only">Model picker demo</a>
        <ModelPicker />
      </div>
    </div>
  );
}
