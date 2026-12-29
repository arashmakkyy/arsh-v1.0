import { AnimatePresence, motion } from "motion/react";
import { Nfc } from "lucide-react";
import { groupsFor } from "./card-utils";
import { SIGNATURE_STRIP } from "./materials";
import { MATERIALS } from "./materials";
import { Chip, Lens, Materials, NetworkLogo, Slot, type FaceData } from "./card-parts";

const spring = { type: "spring", stiffness: 520, damping: 34, mass: 0.8 } as const;

export function CardFront(data: FaceData) {
  const mat = MATERIALS[data.brand];
  const groups = groupsFor(data.brand);
  const total = groups.reduce((a, b) => a + b, 0);
  let at = 0;
  const renderedGroups = groups.map((size, gi) => {
    const slots = Array.from({ length: size }, (_, i) => {
      const index = at + i;
      const digit = data.digits[index];
      const hidden = index >= 4 && index < total - 4;
      const char = !digit ? "•" : data.masked && hidden ? "•" : digit;
      return <Slot key={index} char={char} dim={!digit} width="3.58cqw" />;
    });
    at += size;
    return (
      <span key={gi} className="inline-flex" style={{ marginInlineEnd: gi < groups.length - 1 ? "2.4cqw" : 0 }}>
        {slots}
      </span>
    );
  });
  const expiry = [0, 1, 2, 3].map((i) => (
    <span key={i} className="inline-flex items-center">
      {i === 2 ? <span className="mx-[0.4cqw]" style={{ opacity: 0.6 }}>/</span> : null}
      <Slot char={data.expiryDigits[i] ?? "•"} dim={!data.expiryDigits[i]} width="2.5cqw" />
    </span>
  ));
  return (
    <div
      className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
      style={{ borderRadius: "3.72cqw", color: mat.ink, transition: "color 0.45s" }}
    >
      <Materials brand={data.brand} prevBrand={data.prevBrand} reduced={data.reduced} />
      <div className="relative z-10 h-full w-full" dir="ltr">
        <span
          className="absolute font-medium"
          style={{ insetInlineStart: "6.9%", top: "9.5%", fontSize: "4.8cqw", letterSpacing: "-0.02em" }}
        >
          {data.issuer}
        </span>
        <span className="absolute" style={{ insetInlineStart: "7.4%", top: "31%" }}>
          <Chip />
        </span>
        <Nfc
          aria-hidden="true"
          className="absolute"
          style={{
            insetInlineStart: "23.5%",
            top: "33.5%",
            width: "6.3cqw",
            height: "6.3cqw",
            opacity: 0.64,
          }}
        />
        {data.brand === "amex" ? (
          <div
            aria-hidden="true"
            onClick={() => data.onFocusField("cvc")}
            className="absolute flex cursor-pointer justify-end gap-[0.4cqw] border-0 bg-transparent p-0 text-inherit"
            style={{ insetInlineEnd: "6.9%", top: "33.5%", fontSize: "3.2cqw" }}
          >
            {[0, 1, 2, 3].map((i) => (
              <Slot key={i} char={data.cvc[i] ?? "•"} dim={!data.cvc[i]} width="1.95cqw" />
            ))}
          </div>
        ) : null}
        <div
          aria-hidden="true"
          onClick={() => data.onFocusField("number")}
          className="absolute flex cursor-pointer border-0 bg-transparent p-0 text-inherit"
          style={{ insetInlineStart: "6.9%", top: "55.5%", fontSize: "5.6cqw", fontVariantNumeric: "tabular-nums" }}
        >
          {renderedGroups}
        </div>
        <span className="absolute" style={{ insetInlineStart: "6.9%", top: "75.5%", fontSize: "2.3cqw", opacity: 0.6 }}>
          Card holder
        </span>
        <div
          aria-hidden="true"
          onClick={() => data.onFocusField("name")}
          className="absolute flex max-w-[43%] cursor-pointer overflow-hidden whitespace-nowrap border-0 bg-transparent p-0 text-inherit"
          style={{ insetInlineStart: "6.9%", top: "80.5%", fontSize: "3.8cqw" }}
        >
          {data.name ? (
            [...data.name].map((ch, i) => (
              <motion.span
                key={`${i}-${ch}`}
                initial={{ y: "-60%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={spring}
                className="inline-block"
              >
                {ch === " " ? "\u00a0" : ch}
              </motion.span>
            ))
          ) : (
            <span style={{ opacity: 0.6 }}>{data.namePlaceholder}</span>
          )}
        </div>
        <span className="absolute" style={{ insetInlineStart: "55.1%", top: "75.5%", fontSize: "2.3cqw", opacity: 0.6 }}>
          Expires
        </span>
        <div
          aria-hidden="true"
          onClick={() => data.onFocusField("expiry")}
          className="absolute flex cursor-pointer border-0 bg-transparent p-0 text-inherit"
          style={{ insetInlineStart: "55.1%", top: "80.5%", fontSize: "3.8cqw", fontVariantNumeric: "tabular-nums" }}
        >
          {expiry}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={data.brand}
            className="absolute flex items-end justify-end"
            style={{ insetInlineEnd: "6.9%", bottom: "6.5%", minHeight: "7.7cqw" }}
            initial={data.reduced ? false : { y: 10, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={data.reduced ? undefined : { y: -6, opacity: 0 }}
            transition={spring}
          >
            <NetworkLogo brand={data.brand} />
          </motion.span>
        </AnimatePresence>
        <Lens
          field={
            data.focused === "cvc"
              ? data.brand === "amex"
                ? "cid"
                : null
              : data.focused
          }
          color={data.accentColor}
          reduced={data.reduced}
        />
      </div>
    </div>
  );
}

export function CardBack(data: FaceData) {
  const mat = MATERIALS[data.brand];
  const last4 = data.digits.slice(-4);
  return (
    <div
      className="absolute inset-0 overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)]"
      style={{ borderRadius: "3.72cqw", color: mat.ink, transition: "color 0.45s" }}
    >
      <Materials brand={data.brand} prevBrand={data.prevBrand} reduced={data.reduced} />
      <div className="relative z-10 h-full w-full" dir="ltr">
        <div
          className="absolute inset-x-0"
          style={{ top: "13%", height: "19.5%", background: "var(--neutral-11)" }}
        />
        <div
          className="absolute flex items-center justify-end"
          style={{
            insetInlineStart: "6.9%",
            top: "44%",
            width: "62%",
            height: "16.5%",
            background: SIGNATURE_STRIP,
            borderRadius: "1cqw 0 0 1cqw",
            paddingInlineEnd: "2cqw",
          }}
        >
          <span
            style={{
              fontSize: "3.2cqw",
              color: "color-mix(in oklab, var(--neutral-11) 72%, transparent)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {last4}
          </span>
        </div>
        <div
          aria-hidden="true"
          onClick={() => data.onFocusField("cvc")}
          className="absolute flex cursor-pointer items-center justify-center border-0 p-0"
          style={{
            insetInlineStart: "68.9%",
            top: "44%",
            width: "24.2%",
            height: "16.5%",
            background: "var(--neutral-0)",
            borderRadius: "0 1cqw 1cqw 0",
            color: "var(--neutral-11)",
            fontSize: "4.2cqw",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {[0, 1, 2].map((i) => (
            <Slot key={i} char={data.cvc[i] ?? "•"} dim={!data.cvc[i]} width="2.6cqw" />
          ))}
        </div>
        <span
          className="absolute"
          style={{ insetInlineEnd: "6.9%", top: "63%", fontSize: "2.3cqw", opacity: 0.6 }}
        >
          Security code
        </span>
        <span
          className="absolute font-medium"
          style={{ insetInlineStart: "6.9%", bottom: "7%", fontSize: "3.4cqw", letterSpacing: "-0.02em" }}
        >
          {data.issuer}
        </span>
        <span
          className="absolute flex items-end justify-end"
          style={{ insetInlineEnd: "6.9%", bottom: "6.5%" }}
        >
          <NetworkLogo brand={data.brand} small />
        </span>
        <Lens field={data.focused === "cvc" ? "cvv" : null} color={data.accentColor} reduced={data.reduced} />
      </div>
    </div>
  );
}
