import { LogoField } from "../../components/arsh/blocks/logo-field";

export function LogoFieldDemo() {
  return (
    <div data-accent="blue" className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[650px]">
        <a href="#" className="sr-only">Logo field demo</a>
        <LogoField />
      </div>
    </div>
  );
}
