import { Globe, LoaderCircle, X } from "lucide-react";
import { CircleLock, PrimaryButton, ProviderMark, Swap } from "./parts";
import { RecordRow, TableHead } from "./rows";
import { cn } from "./cn";
import { useDomainVerify } from "./use-domain-verify";
import type { DomainVerifyProps } from "./types";

export function DomainVerify(props: DomainVerifyProps) {
  const {
    title = "Custom domain",
    description = "Connect a domain to your workspace.",
    provider,
    className,
  } = props;
  const {
    labels, playing, setPlaying, phase, input, setInput, domain, records,
    rows, certificate, issuing, error, setError, announcement, rootRef, addDomain,
    runVerify, reset,
  } = useDomainVerify(props);

  const providerName = provider === undefined ? "Cloudflare" : provider?.name;
  const footerText =
    phase === "enter" || phase === "adding"
      ? error
        ? labels.invalidDomain
        : "Add a domain"
      : phase === "checking"
        ? labels.checkingDns
        : phase === "invalid"
          ? labels.needsFix(
              Object.values(rows).filter((r) => r.status === "invalid").length,
            )
          : phase === "verified"
            ? labels.domainVerified
            : providerName
              ? labels.addRecordsAt(records.length, providerName)
              : labels.addRecords(records.length);

  const meta =
    phase === "verified" ? (
      issuing || !certificate ? (
        <>
          <LoaderCircle size={14} strokeWidth={1.5} aria-hidden="true" className="animate-spin [animation-duration:1.2s]" />
          <span>{labels.issuingSsl}</span>
        </>
      ) : (
        <>
          <CircleLock />
          <span className="@max-[543px]:hidden">
            {labels.sslBy(certificate.issuer, certificate.renews)}
          </span>
          <span className="@min-[544px]:hidden">
            {labels.sslByShort(certificate.issuer)}
          </span>
        </>
      )
    ) : providerName ? (
      <>
        {provider?.mark ?? <ProviderMark />}
        <span className="@max-[543px]:hidden">
          {labels.dnsHostedAt(providerName)}
        </span>
        <span className="@min-[544px]:hidden">{labels.dnsAt(providerName)}</span>
      </>
    ) : null;

  const entered = phase !== "enter" && phase !== "adding";

  return (
    <section
      ref={rootRef}
      aria-label={title}
      onPointerDown={() => playing && setPlaying(false)}
      onKeyDown={() => playing && setPlaying(false)}
      className={cn("@container w-full max-w-[680px]", className)}
    >
      <div className="overflow-hidden rounded-3xl border border-border bg-surface text-[13px] leading-[18.2px] tracking-[-0.065px] text-foreground @max-[543px]:rounded-none @max-[543px]:border-0 @max-[543px]:bg-transparent">
      <div className="px-5 pt-5 pb-4 @max-[543px]:p-4 @max-[543px]:pb-[14px]">
        <header>
          <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
            {title}
          </h3>
          <p className="mt-1 text-xs leading-[16.8px] text-secondary">
            {description}
          </p>
        </header>
        <div
          className={cn(
            "mt-4 flex h-14 items-center gap-3 rounded-[14px] border border-border bg-surface pe-2 ps-4",
            "@max-[543px]:ps-[13px]",
            error && phase === "enter" && "border-[var(--danger)]",
          )}
        >
          <Globe
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="shrink-0 text-[color-mix(in_oklab,var(--text-muted)_50%,var(--text-secondary))] @max-[543px]:hidden"
          />
          {entered ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-start font-medium">
                  <bdi dir="ltr">{domain}</bdi>
                </p>
                {meta ? (
                  <div className="flex items-center gap-1.5 text-xs leading-[16.8px] text-secondary">
                    {meta}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                aria-label={labels.removeDomain}
                onClick={reset}
                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </>
          ) : (
            <label className="min-w-0 flex-1">
              <span className="sr-only">{labels.domain}</span>
              <input
                dir="ltr"
                value={input}
                placeholder="app.acme.com"
                aria-invalid={error || undefined}
                aria-describedby="domain-verify-status"
                onChange={(event) => {
                  setInput(event.target.value);
                  setError(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void addDomain();
                }}
                className="h-10 w-full bg-transparent text-start outline-none placeholder:text-muted"
              />
            </label>
          )}
        </div>
        <div className="mt-4 @max-[543px]:mt-4">
          <TableHead labels={labels} />
          {entered || phase === "adding" ? (
            <ul aria-label={labels.recordsLabel}>
              {records.map((record, index) => (
                <RecordRow
                  key={record.id}
                  record={record}
                  index={index}
                  labels={labels}
                  state={rows[record.id] ?? { status: "unchecked" }}
                />
              ))}
            </ul>
          ) : (
            <>
              <ul aria-hidden="true" className="sr-only">
                {records.map((record) => (
                  <li key={record.id}>{record.type}</li>
                ))}
              </ul>
              <div className="flex h-36 items-center justify-center @max-[543px]:h-36">
                <p className="text-center text-xs leading-[16.8px] text-secondary">
                  {labels.emptyRecords}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      <footer className="flex items-center gap-4 border-t border-[var(--border-subtle)] px-5 py-3 @max-[543px]:flex-col @max-[543px]:items-stretch @max-[543px]:gap-2 @max-[543px]:px-4">
        <div
          id="domain-verify-status"
          className={cn(
            "min-w-0 flex-1",
            error && phase === "enter" && "text-[var(--danger)]",
          )}
        >
          <Swap swapKey={footerText}>
            <bdi>{footerText}</bdi>
          </Swap>
        </div>
        {phase === "verified" ? (
          <button
            type="button"
            onClick={reset}
            className="flex h-8 min-w-[116px] cursor-pointer items-center justify-center rounded-[13px] border border-border px-3 font-medium whitespace-nowrap transition-colors outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--accent)] @max-[543px]:w-full"
          >
            {labels.addAnother}
          </button>
        ) : (
          <PrimaryButton
            busy={phase === "adding" || phase === "checking"}
            busyLabel={phase === "adding" ? labels.adding : labels.checking}
            onClick={() =>
              phase === "enter" ? void addDomain() : void runVerify()
            }
          >
            {phase === "enter"
              ? labels.addDomain
              : phase === "invalid"
                ? labels.checkAgain
                : labels.verifyDns}
          </PrimaryButton>
        )}
      </footer>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
      </div>
    </section>
  );
}

export default DomainVerify;
