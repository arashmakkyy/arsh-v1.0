import { PACKAGE_MANAGERS } from "./data";
import { CodeLine } from "./highlight";
import { CodeShell, CopyButton, FileName, Swap } from "./parts";
import { TabList } from "./tabs";
import type {
  InstallSnippetFramework,
  InstallSnippetPackageManager,
  InstallSnippetStep,
} from "./types";

export const PRE_CLASS =
  "overflow-x-auto px-3.5 py-3 font-mono text-xs leading-5 text-foreground";

export function installCode(
  framework: InstallSnippetFramework,
  pm: InstallSnippetPackageManager,
) {
  if ("packages" in framework.install) {
    const verb = PACKAGE_MANAGERS.find(p => p.id === pm)?.verb ?? "install";
    return `${pm} ${verb} ${framework.install.packages}`;
  }
  return framework.install.code;
}

interface BlockProps {
  frameworks: InstallSnippetFramework[];
  active: InstallSnippetFramework;
  keyValue: string;
  keyIsPlaceholder: boolean;
  onCopy: (step: InstallSnippetStep, value: string) => void;
}

function snippetLayers(
  frameworks: InstallSnippetFramework[],
  get: (f: InstallSnippetFramework) => string,
  keyValue: string,
  keyIsPlaceholder: boolean,
  numbered = false,
) {
  return frameworks.map(f => ({
    key: f.id,
    node: (
      <pre dir="ltr" className={PRE_CLASS}>
        <code>
          {get(f)
            .split("\n")
            .map((line, i) => (
              <span key={i} className="flex">
                {numbered && (
                  <span aria-hidden="true" className="w-6 shrink-0 text-muted select-none">
                    {i + 1}
                  </span>
                )}
                <span className="whitespace-pre">
                  <CodeLine
                    text={line || " "}
                    keyValue={keyValue}
                    keyIsPlaceholder={keyIsPlaceholder}
                  />
                </span>
              </span>
            ))}
        </code>
      </pre>
    ),
  }));
}

function fileLayers(
  frameworks: InstallSnippetFramework[],
  get: (f: InstallSnippetFramework) => string,
) {
  return frameworks.map(f => ({ key: f.id, node: <FileName>{get(f)}</FileName> }));
}

/** Step 1: package-manager tabs (or CDN file) plus the install command. */
export function InstallBlock({
  frameworks,
  active,
  pm,
  onPmChange,
  uid,
  keyValue,
  keyIsPlaceholder,
  onCopy,
}: BlockProps & {
  pm: InstallSnippetPackageManager;
  onPmChange: (id: string) => void;
  uid: string;
}) {
  const isPackages = "packages" in active.install;
  return (
    <CodeShell
      header={
        <>
          <div className="min-w-0 flex-1">
            {isPackages ? (
              <TabList
                items={PACKAGE_MANAGERS}
                value={pm}
                onChange={onPmChange}
                label="Package manager"
                variant="package"
                layoutId={`${uid}-pm`}
                idPrefix={`${uid}-pm`}
              />
            ) : (
              <Swap
                activeKey={active.id}
                layers={fileLayers(frameworks, f =>
                  "packages" in f.install ? "" : f.install.file,
                )}
              />
            )}
          </div>
          <CopyButton
            label="Copy install command"
            onCopy={() => onCopy("install", installCode(active, pm))}
          />
        </>
      }
    >
      <Swap
        activeKey={`${active.id}-${pm}`}
        layers={frameworks.flatMap(f =>
          PACKAGE_MANAGERS.map(p => ({
            key: `${f.id}-${p.id}`,
            node: (
              <pre dir="ltr" className={PRE_CLASS}>
                <code>
                  <CodeLine
                    text={installCode(f, p.id)}
                    keyValue={keyValue}
                    keyIsPlaceholder={keyIsPlaceholder}
                  />
                </code>
              </pre>
            ),
          })),
        )}
      />
    </CodeShell>
  );
}

/** Steps 2 and 3: file header plus highlighted snippet (numbered for code). */
export function SnippetBlock({
  frameworks,
  active,
  step,
  numbered = false,
  copyLabel,
  keyValue,
  keyIsPlaceholder,
  onCopy,
}: BlockProps & { step: "key" | "code"; numbered?: boolean; copyLabel: string }) {
  const get = (f: InstallSnippetFramework) => f[step];
  return (
    <CodeShell
      header={
        <>
          <div className="min-w-0 flex-1">
            <Swap activeKey={active.id} layers={fileLayers(frameworks, f => get(f).file)} />
          </div>
          <CopyButton
            label={copyLabel}
            onCopy={() =>
              onCopy(step, get(active).code.split("{{key}}").join(keyValue))
            }
          />
        </>
      }
    >
      <Swap
        activeKey={active.id}
        layers={snippetLayers(
          frameworks,
          f => get(f).code,
          keyValue,
          keyIsPlaceholder,
          numbered,
        )}
      />
    </CodeShell>
  );
}
