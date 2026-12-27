import { CodeBlock } from "../../components/arsh/components/code-block";

export function CodeBlockDemo() {
  const code = [
    "export function greet(name: string) {",
    '  return "Hello, " + name + "!";',
    "}",
  ].join("\n");

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <CodeBlock code={code} filename="greet.ts" language="ts" />
      </div>
    </div>
  );
}
