import { Carousel } from "../../components/arsh/components/carousel";

export function CarouselDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <Carousel label="Featured stays" slideSize="72%">
          {["Harbour suite", "Garden studio", "Rooftop loft"].map((title, index) => (
            <div key={title} className="flex h-56 flex-col justify-end rounded-surface border border-border bg-surface-raised p-5 shadow-resting">
              <span className="text-xs font-medium text-muted">0{index + 1}</span>
              <h3 className="font-display text-xl font-medium text-foreground">{title}</h3>
            </div>
          ))}
        </Carousel>
      </div>
    </div>
  );
}
