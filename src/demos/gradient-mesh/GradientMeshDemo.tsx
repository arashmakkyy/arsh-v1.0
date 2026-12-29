import { GradientMesh } from "../../components/arsh/components/gradient-mesh";

export function GradientMeshDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full w-full items-center justify-center bg-background p-6 sm:p-8"
    >
      <div className="w-full max-w-[904px]">
        <GradientMesh
          label="Hero background"
          hint="Drag points to blend colors"
          base="#cff8ff"
          grain={0.3}
          palette={[
            { name: "Cobalt", color: "#1545ff" },
            { name: "Ice", color: "#cff8ff" },
            { name: "Iris", color: "#7669ff" },
            { name: "Marine", color: "#062078" },
            { name: "Cyan", color: "#29ccff" },
            { name: "Peach", color: "#ffbb89" },
            { name: "Coral", color: "#fc705c" },
            { name: "Ink", color: "#10142c" },
            { name: "Linen", color: "#fff1d8" },
          ]}
          points={[
            { name: "Cobalt", color: "#1545ff", x: 0.23, y: 0.36, spread: 0.68 },
            { name: "Ice", color: "#cff8ff", x: 0.46, y: 0.63, spread: 0.46 },
            { name: "Iris", color: "#7669ff", x: 0.89, y: 0.26, spread: 0.7 },
            { name: "Marine", color: "#062078", x: 0.82, y: 0.72, spread: 0.52 },
            { name: "Cyan", color: "#29ccff", x: 0.08, y: 0.78, spread: 0.57 },
          ]}
        />
      </div>
    </div>
  );
}
