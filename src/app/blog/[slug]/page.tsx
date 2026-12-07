import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/Container";
import { CTABlock } from "@/components/CTABlock";
import { BlogBody } from "@/components/BlogBody";
import { MandalaDivider } from "@/components/MandalaDivider";
import { blogCategories, blogPosts, postBySlug, type BlogBlock } from "@/data/blog";

function estimateReadingMinutes(blocks?: BlogBlock[]) {
  if (!blocks) return null;
  const words = blocks
    .map((b) => {
      if (b.type === "p" || b.type === "h2" || b.type === "quote") return b.text;
      if (b.type === "list") return b.items.join(" ");
      return "";
    })
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) notFound();

  const category = blogCategories.find((c) => c.slug === post.category);
  const readingMinutes = estimateReadingMinutes(post.body);
  const coverImage =
    post.coverSrc && post.coverWidth && post.coverHeight
      ? {
          src: post.coverSrc,
          width: post.coverWidth,
          height: post.coverHeight,
          alt: post.title,
        }
      : undefined;

  return (
    <>
      <section className="pt-10 pb-6 md:pt-16 md:pb-8">
        <Container>
          <div className="mx-auto max-w-3xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-clay-dark transition hover:underline"
            >
              ← Späť na blog
            </Link>
            <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-sage-dark uppercase">
              {category?.title}
              {post.subcategory ? ` — ${post.subcategory}` : ""}
            </p>
            <h1 className="mt-2 font-serif text-3xl leading-tight text-ink md:text-5xl">
              {post.title}
            </h1>
            {readingMinutes ? (
              <p className="mt-4 text-xs font-medium tracking-wide text-ink-soft/80">
                Čítanie cca {readingMinutes} min
              </p>
            ) : null}
          </div>
        </Container>
      </section>

      <MandalaDivider />

      <section className="py-8 md:py-12">
        <Container>
          <div className="mx-auto max-w-3xl">
            {post.body ? (
              <BlogBody blocks={post.body} coverImage={coverImage} />
            ) : post.pending ? (
              // Interná poznámka pre vývoj (nie je vidieť na webe): plný text tohto
              // článku ešte čaká na dodanie od Moniky — pozri TODO.md.
              <div className="rounded-[1.75rem] border border-sand bg-cream-dark/40 p-6 text-sm text-ink-soft md:p-8">
                <p className="font-serif text-lg text-ink">Tento článok pripravujeme.</p>
                <p className="mt-2">{post.excerpt}</p>
                <p className="mt-2">Čoskoro sa sem vrátime s jeho plným znením.</p>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      <section className="pt-6 pb-20 md:pb-28">
        <Container>
          <CTABlock heading="Chceš zažiť to, o čom bol tento článok?" ctaLabel={post.ctaLabel} ctaHref={post.ctaHref} />
        </Container>
      </section>
    </>
  );
}
