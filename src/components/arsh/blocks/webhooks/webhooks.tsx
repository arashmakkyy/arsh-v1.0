import { useId } from "react";
import { sampleEventOptions } from "./sample-data";
import type { WebhooksProps } from "./types";
import { AddShell } from "./add-form";
import { EndpointList } from "./endpoint-list";
import { DetailHead, VolumeChart } from "./detail";
import { DeliveryList } from "./deliveries";
import { Inspector } from "./inspector";
import { Roll, SecondaryButton, SwapText } from "./parts";
import { useWebhooks } from "./use-webhooks";

export function Webhooks(props: WebhooksProps) {
  const eventOptions = props.eventOptions ?? sampleEventOptions;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const detailId = `webhooks-detail-${uid}`;
  const inspectorId = `webhooks-inspector-${uid}`;
  const {
    labels, endpoints, endpoint, delivery, selectedDeliveryId,
    tab, setTab, shellMode, setShellMode, secret, sendingId, testSending,
    flashEndpointId, flashDeliveryId, status, setStatus, countNote,
    selectEndpoint, selectDelivery, handleAdd, handleDone, handleRetry, handleTest,
  } = useWebhooks(props);
  if (!endpoint) return null;

  return (
    <section
      aria-label={labels.title}
      className={`@container w-full overflow-hidden rounded-3xl border border-border bg-surface font-sans text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground antialiased ${props.className ?? ""}`}
    >
      <div className="px-5 py-4 @max-[540px]:px-4">
        <header>
          <h2 className="text-[15px] leading-[16.5px] font-medium tracking-[-0.075px]">
            {labels.title}
          </h2>
          <p className="mt-[2px] max-w-[540px] text-secondary">{labels.subtitle}</p>
        </header>
        <div className="mt-4 grid grid-cols-[1fr_auto] items-start">
          <p
            aria-hidden={shellMode !== "closed" || undefined}
            className={`col-start-1 row-start-1 flex h-9 items-center gap-1 pe-[168px] text-secondary transition-opacity duration-150 @max-[540px]:pe-0 ${
              shellMode !== "closed" ? "pointer-events-none opacity-0" : ""
            }`}
          >
            <span className="font-medium text-foreground">
              <Roll value={String(endpoints.length)} />
            </span>
            <span className="sr-only">{endpoints.length}</span>
            <span>{labels.endpoints}</span>
            <span className="flex items-center gap-[9px] ps-[9px] text-muted @max-[540px]:hidden">
              <span aria-hidden="true" className="size-[3px] rounded-full bg-border-strong" />
              <SwapText text={countNote} />
            </span>
          </p>
          <AddShell
            mode={shellMode}
            labels={labels}
            eventOptions={eventOptions}
            secret={secret}
            onOpen={() => {
              setShellMode("form");
              setStatus("Enter an HTTPS URL and choose the events it should receive.");
            }}
            onClose={() => setShellMode("closed")}
            onSubmit={handleAdd}
            onDone={handleDone}
          />
        </div>
      </div>

      <EndpointList
        endpoints={endpoints}
        selectedId={endpoint.id}
        labels={labels}
        detailId={detailId}
        flashId={flashEndpointId}
        onSelect={selectEndpoint}
      />

      <div id={detailId} className="border-t border-border">
        <DetailHead endpoint={endpoint} labels={labels} />
        <VolumeChart endpoint={endpoint} labels={labels} />
        <div className="mt-4 border-t border-border">
          <div className="grid grid-cols-[minmax(0,1fr)] @min-[880px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {endpoint.deliveries.length > 0 ? (
              <DeliveryList
                endpoint={endpoint}
                selectedId={selectedDeliveryId}
                labels={labels}
                inspectorId={inspectorId}
                sendingId={sendingId}
                flashId={flashDeliveryId}
                onSelect={selectDelivery}
                onRetry={handleRetry}
              />
            ) : (
              <div className="py-3">
                <h4 className="px-5 text-xs leading-[13.2px] font-medium text-muted @max-[540px]:px-4">
                  {labels.recentDeliveries}
                </h4>
                <div className="grid gap-1.5 px-5 pt-2 pb-1 @max-[540px]:px-4">
                  <p className="text-[13px] leading-[18.85px] font-medium">{labels.noDeliveriesYet}</p>
                  <p className="max-w-[360px] text-xs leading-[17.4px] text-muted">
                    Send a test event to check that <bdi dir="ltr">{endpoint.host}</bdi> answers
                    with a 2xx status.
                  </p>
                  <SecondaryButton onClick={handleTest} className="mt-1.5 w-fit">
                    {testSending ? labels.sending : labels.sendTestEvent}
                  </SecondaryButton>
                </div>
              </div>
            )}
            {delivery ? (
              <Inspector
                delivery={delivery}
                labels={labels}
                tab={tab}
                onTabChange={setTab}
                id={inspectorId}
              />
            ) : (
              <section
                id={inspectorId}
                aria-label={labels.inspectorHint}
                className="flex items-start px-5 pt-4 pb-5 @max-[540px]:px-4"
              >
                <p className="py-2 text-muted">{labels.inspectorHint}</p>
              </section>
            )}
          </div>
        </div>
      </div>

      <footer className="sr-only">
        <p role="status">{status}</p>
      </footer>
    </section>
  );
}
