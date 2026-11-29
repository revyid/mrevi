/**
 * Ornamen klasik (stipple · marmer · Romawi) — satu sumber untuk semua repo.
 * Aset: /public/art/*.webp (transparan, sudah di-crop rapat — rasio di bawah dihitung dari file itu).
 * Gaya: lihat blok DECOR di app/globals.css.
 */
import type { CSSProperties } from "react";

const V = "decor2"; // cache-bust: nama file sama, isi baru

export const ART = {
  laurelBust: { src: "/art/01-laurel-bust.webp", w: 819, h: 860 },
  pointingHand: { src: "/art/02-pointing-hand.webp", w: 1100, h: 777 },
  reachingHand: { src: "/art/03-reaching-hand.webp", w: 1100, h: 737 },
  brokenColumn: { src: "/art/04-broken-column.webp", w: 543, h: 900 },
  laurelBranch: { src: "/art/05-laurel-branch.webp", w: 900, h: 607 },
  wingedMessenger: { src: "/art/06-winged-messenger.webp", w: 605, h: 900 },
  handHoldingLaurel: { src: "/art/08-hand-holding-laurel.webp", w: 900, h: 601 },
  classicalMask: { src: "/art/09-classical-mask.webp", w: 638, h: 800 },
  cloud: { src: "/art/10-cloud-fragment.webp", w: 1100, h: 412 },
} as const;

export type ArtName = keyof typeof ART;

export function Ornament({
  art,
  className = "",
  style,
  eager = false,
}: {
  art: ArtName;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  const a = ART[art];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${a.src}?v=${V}`}
      alt=""
      aria-hidden="true"
      width={a.w}
      height={a.h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`decor ${className}`}
      style={style}
    />
  );
}

/** Relung lengkung — untuk patung, pilar, malaikat. Atur lebar lewat className (mis. "w-28"). */
export function Niche({ art, className = "" }: { art: ArtName; className?: string }) {
  return (
    <div className={`niche ${className}`} aria-hidden="true">
      <span className="stipple" />
      <Ornament art={art} className="niche-art" />
    </div>
  );
}

/** Medali bulat (cameo) — untuk area sempit seperti sidebar. Atur ukuran lewat className (mis. "size-16"). */
export function Medallion({ art, className = "" }: { art: ArtName; className?: string }) {
  return (
    <div className={`medallion ${className}`} aria-hidden="true">
      <span className="stipple" />
      <Ornament art={art} className="medallion-art" />
    </div>
  );
}

/** Garis greek key. Atur lebar lewat className (mis. "w-12"). */
export function Meander({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`meander ${className}`} />;
}

/** Sepasang cabang laurel simetris yang "duduk" di atas garis (taruh di dalam parent `relative`). */
export function LaurelDivider() {
  return (
    <div className="laurel-divider" aria-hidden="true">
      <Ornament art="laurelBranch" className="laurel-l" />
      <span className="laurel-dot" />
      <Ornament art="laurelBranch" />
    </div>
  );
}

/** Komposisi "Creation of Adam": dua tangan sejajar, ujung jari bertemu di tengah, awan di sisi kosong. */
export function CreationScene({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <figure className={`m-0 ${className}`}>
      <div className="creation" aria-hidden="true">
        <span className="stipple c-field" />
        <Ornament art="cloud" className="decor-soft c-cloud" />
        <span className="c-spark" />
        <Ornament art="pointingHand" className="c-left" eager />
        <Ornament art="reachingHand" className="c-right" eager />
      </div>
      <figcaption className="mt-5 flex items-center justify-center gap-4 text-subtle">
        <Meander className="w-14" />
        <span className="serif text-xs uppercase tracking-[0.24em]">{caption}</span>
        <Meander className="w-14" />
      </figcaption>
    </figure>
  );
}

/** Tangan "Creation of Adam" sebagai lapisan belakang hero. Parent harus `relative isolate overflow-hidden`. */
export function CreationBackdrop() {
  return (
    <div className="creation-bg" aria-hidden="true">
      <div className="creation">
        <span className="stipple c-field" />
        <Ornament art="cloud" className="decor-soft c-cloud" eager />
        <span className="c-spark" />
        <Ornament art="pointingHand" className="c-left" eager />
        <Ornament art="reachingHand" className="c-right" eager />
      </div>
    </div>
  );
}

/** Caption "ARS ET …" dengan greek key, tanpa gambar (dipakai bersama CreationBackdrop). */
export function CreationCaption({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <p className={`flex items-center justify-center gap-4 text-subtle ${className}`}>
      <Meander className="w-14" />
      <span className="serif text-xs uppercase tracking-[0.24em]">{caption}</span>
      <Meander className="w-14" />
    </p>
  );
}
