import { CardStack } from "../../components/arsh/components/card-stack";

export function CardStackDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <CardStack
            items={[
              { id: "lisbon", title: "Lisbon", blurb: "Terracotta rooftops and a yellow tram climbing the hill." },
              { id: "porto", title: "Porto", blurb: "Azulejo tiles and a slow river at dusk." },
              { id: "madeira", title: "Madeira", blurb: "Mountain ridges rising above the clouds." },
            ]}
            getKey={(item) => item.id}
            getLabel={(item) => item.title}
            renderCard={(item) => (
              <div className="flex h-full flex-col justify-between rounded-surface border border-border bg-surface p-6 shadow-floating">
                <span className="text-xs uppercase tracking-wide text-muted">Shortlist</span>
                <div>
                  <h3 className="font-display text-2xl font-medium text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm text-secondary">{item.blurb}</p>
                </div>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
}
