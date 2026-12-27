"use client";

/**
 * Lets an app swap the link and image elements Arsh components render (arsh#13).
 *
 * Without a provider, Arsh renders a plain `<a>` and `<img>`, so components work in any React app (Vite, Remix, Astro,
 * plain React). Wrap the app once to use your framework's or your own components instead:
 *
 *   import Link from "next/link";
 *   import Image from "next/image";
 *   import { ArshProvider } from "@/components/arsh/lib/arsh-provider";
 *
 *   <ArshProvider link={Link} image={Image}>{children}</ArshProvider>
 *
 * Any component that accepts these props works, such as a locale-aware Link from next-intl or a React Router Link
 * wrapped to map `href` to `to`.
 */
import { createContext, createElement, useContext, useMemo, type AnchorHTMLAttributes, type ComponentType, type ImgHTMLAttributes, type ReactNode, type Ref } from "react";

/** The props Arsh passes to a link: an href plus ordinary anchor attributes. */
export interface ArshLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * The props Arsh passes to an image. A subset of next/image's props, so next/image can be passed as is: either `fill`
 * (cover the positioned parent) or `width` and `height`, plus `sizes` and `priority` as hints.
 */
export interface ArshImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height" | "loading" | "srcSet"> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Fills the nearest positioned parent, like next/image's `fill`. */
  fill?: boolean;
  /** Loads the image eagerly with high priority, like next/image's `priority`. */
  priority?: boolean;
  loading?: "eager" | "lazy";
  ref?: Ref<HTMLImageElement>;
}

export type ArshLinkComponent = ComponentType<ArshLinkProps>;
export type ArshImageComponent = ComponentType<ArshImageProps>;

/** The default link: a plain anchor. */
export function ArshAnchor(props: ArshLinkProps) {
  return <a {...props} />;
}

const fillStyle = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;

/** The default image: a plain, lazily decoded `<img>` that understands `fill` and `priority`. */
export function ArshImg({ alt, fill, priority, loading, style, ...props }: ArshImageProps) {
  // eslint-disable-next-line @next/next/no-img-element -- the framework-free default; pass next/image through ArshProvider instead.
  return <img alt={alt} decoding="async" {...props} loading={loading ?? (priority ? "eager" : "lazy")} fetchPriority={priority ? "high" : props.fetchPriority} style={fill ? { ...fillStyle, ...style } : style} />;
}

interface ArshComponents {
  link: ArshLinkComponent;
  image: ArshImageComponent;
}

const ArshContext = createContext<ArshComponents>({ link: ArshAnchor, image: ArshImg });

export interface ArshProviderProps {
  /** The link component Arsh renders for navigation, such as next/link or your own wrapped Link. Defaults to `<a>`. */
  link?: ArshLinkComponent;
  /** The image component Arsh renders for photos, such as next/image. Defaults to `<img>`. */
  image?: ArshImageComponent;
  children: ReactNode;
}

/** Sets the link and image components for every Arsh component inside it. Nested providers inherit what they do not set. */
export function ArshProvider({ link, image, children }: ArshProviderProps) {
  const parent = useContext(ArshContext);
  const value = useMemo(() => ({ link: link ?? parent.link, image: image ?? parent.image }), [link, image, parent]);
  return <ArshContext.Provider value={value}>{children}</ArshContext.Provider>;
}

/** The link component from the nearest ArshProvider, or a plain anchor. */
export const useArshLink = () => useContext(ArshContext).link;
/** The image component from the nearest ArshProvider, or a plain img. */
export const useArshImage = () => useContext(ArshContext).image;

/** What Arsh components render for a link: the provider's link component, or a plain anchor. */
export function ArshLink(props: ArshLinkProps) {
  return createElement(useArshLink(), props);
}

/** What Arsh components render for an image: the provider's image component, or a plain img. */
export function ArshImage(props: ArshImageProps) {
  return createElement(useArshImage(), props);
}
