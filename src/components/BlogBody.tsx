import Image from "next/image";
import { PlaceholderImage } from "./PlaceholderImage";
import type { BlogBlock } from "@/data/blog";

export type CoverImageProp = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

type PhotoOrientation = "portrait" | "square" | "landscape";

function getPhotoOrientation(width: number, height: number): PhotoOrientation {
  const ratio = width / height;
  if (ratio > 1.15) return "landscape";
  if (ratio < 0.9) return "portrait";
  return "square";
}

function CoverFigure({ image }: { image: CoverImageProp }) {
  const orientation = getPhotoOrientation(image.width, image.height);

  if (orientation === "landscape") {
    return (
      <figure className="mx-auto mb-8 w-fit max-w-full rounded-[2rem] border border-sand/90 bg-white/70 p-2.5 shadow-sm">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          priority
          className="block h-auto max-h-[280px] w-auto max-w-full rounded-[1.4rem] sm:max-h-[340px] sm:max-w-[520px]"
        />
      </figure>
    );
  }

  const sizeClass =
    orientation === "portrait"
      ? "max-h-[300px] max-w-[230px] sm:max-h-[340px] sm:max-w-[240px]"
      : "max-h-[250px] max-w-[250px] sm:max-h-[265px] sm:max-w-[265px]";

  return (
    <figure className="mx-auto mb-6 w-fit max-w-full rounded-[2rem] border border-sand/90 bg-white/70 p-2 shadow-sm sm:float-right sm:mt-1 sm:mr-0 sm:mb-4 sm:ml-8 [&+*]:sm:mt-0">
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        priority
        className={`block h-auto w-auto rounded-[1.4rem] ${sizeClass}`}
      />
    </figure>
  );
}

function isFloatSuitable(blocks: BlogBlock[], index: number, orientation: PhotoOrientation): boolean {
  if (orientation === "landscape") return false;
  let trailingChars = 0;
  for (let j = index + 1; j < blocks.length; j++) {
    const next = blocks[j];
    if (next.type === "image") break;
    if (next.type === "p" || next.type === "quote") trailingChars += next.text.length;
    if (next.type === "list") trailingChars += next.items.join(" ").length;
    if (trailingChars >= 200) return true;
  }
  return false;
}

function getBlockFloatSide(blocks: BlogBlock[], index: number, coverFloats: boolean): "right" | "left" {
  let floatCount = coverFloats ? 1 : 0;
  for (let j = 0; j < index; j++) {
    const b = blocks[j];
    if (b.type === "image" && b.src && b.width && b.height) {
      const o = getPhotoOrientation(b.width, b.height);
      if (isFloatSuitable(blocks, j, o)) floatCount++;
    }
  }
  return floatCount % 2 === 0 ? "right" : "left";
}

/**
 * Vykreslí štruktúrovaný obsah článku (odstavce, medzititulky, zvýraznené
 * citácie, zoznamy a miesta pre fotografie) — dodané texty formátované
 * podľa zadania (sekcia 13): "viac obrázků, lepší formátování".
 */
export function BlogBody({
  blocks,
  coverImage,
}: {
  blocks: BlogBlock[];
  coverImage?: CoverImageProp;
}) {
  const coverFloats = Boolean(
    coverImage && getPhotoOrientation(coverImage.width, coverImage.height) !== "landscape",
  );

  return (
    <div className="flow-root space-y-6 text-base leading-relaxed text-ink-soft md:text-lg">
      {coverImage ? <CoverFigure image={coverImage} /> : null}
      {blocks.map((block, i) => {
        switch (block.type) {
          case "p":
            return <p key={i}>{block.text}</p>;
          case "h2":
            return (
              <h2 key={i} className="pt-2 font-serif text-2xl text-ink md:text-3xl">
                {block.text}
              </h2>
            );
          case "quote":
            return (
              <blockquote
                key={i}
                className="overflow-hidden rounded-[1.75rem] bg-clay/10 p-6 font-serif text-lg text-ink italic md:text-xl"
              >
                {block.text}
              </blockquote>
            );
          case "list":
            return (
              <ul key={i} className="space-y-3">
                {block.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );
          case "image": {
            if (!block.src || !block.width || !block.height) {
              return (
                <PlaceholderImage
                  key={i}
                  label={block.label}
                  shape="rounded"
                  className="aspect-video max-w-none"
                />
              );
            }
            const inlineOrientation = getPhotoOrientation(block.width, block.height);
            if (isFloatSuitable(blocks, i, inlineOrientation)) {
              const side = getBlockFloatSide(blocks, i, coverFloats);
              const floatClasses =
                side === "right"
                  ? "sm:float-right sm:mr-0 sm:ml-8"
                  : "sm:float-left sm:ml-0 sm:mr-8";
              const sizeClass =
                inlineOrientation === "portrait"
                  ? "max-h-[300px] max-w-[230px] sm:max-h-[340px] sm:max-w-[240px]"
                  : "max-h-[250px] max-w-[250px] sm:max-h-[265px] sm:max-w-[265px]";

              return (
                <figure
                  key={i}
                  className={`mx-auto mb-6 w-fit max-w-full rounded-[2rem] border border-sand/90 bg-white/70 p-2 shadow-sm sm:clear-both sm:mb-4 ${floatClasses} [&+*]:sm:mt-0`}
                >
                  <Image
                    src={block.src}
                    alt={block.label}
                    width={block.width}
                    height={block.height}
                    className={`block h-auto w-auto rounded-[1.4rem] ${sizeClass}`}
                  />
                </figure>
              );
            }

            return (
              <figure
                key={i}
                className="mx-auto my-8 clear-both w-fit max-w-full rounded-[2rem] border border-sand/90 bg-white/70 p-2.5 shadow-sm"
              >
                <Image
                  src={block.src}
                  alt={block.label}
                  width={block.width}
                  height={block.height}
                  className="block h-auto max-h-[280px] w-auto max-w-full rounded-[1.4rem] sm:max-h-[340px] sm:max-w-[520px]"
                />
              </figure>
            );
          }
          default:
            return null;
        }
      })}
    </div>
  );
}
