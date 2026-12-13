import { compileMDX } from "next-mdx-remote/rsc";
import Head from "next/head";
import ArticleLayout from "@/components/ArticleLayout";
import MDXContainer from "@/components/MDXContainer";
import ReaderStateScript from "@/components/ReaderStateScript";
import { parse, format } from "date-fns";
import { notFound } from "next/navigation";
import { getArticle, getArticleMeta, getArticleSlugs } from "@/utils/mdx";
import { createHeadingCollector } from "@/utils/mdx-headings";

type MetadataProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: MetadataProps) {
  try {
    const { slug } = await params;
    const metadata = getArticleMeta("./src/mdx/projects", slug);
    return {
      title: metadata?.title,
      description: metadata?.description,
    };
  } catch {
    return notFound();
  }
}

export function generateStaticParams() {
  const result = getArticleSlugs("./src/mdx/projects");
  return result;
}

async function ProjectArticle({ params }: MetadataProps) {
  try {
    const { slug } = await params;
    const source = getArticle("./src/mdx/projects", slug);
    const headingCollector = createHeadingCollector();
    const { content, frontmatter } = await compileMDX<{
      title: string;
      date: string;
      topics: string;
      description: string;
      bannerUrl: string;
    }>({
      source: source as string,
      options: {
        parseFrontmatter: true,
        mdxOptions: {
          rehypePlugins: [headingCollector.plugin],
        },
      },
    });
    const parsedDate = parse(frontmatter.date, "dd/MM/yyyy", new Date());
    const formattedDate = format(parsedDate, "dd MMMM yyyy");

    return (
      <>
        <Head>
          <title>{frontmatter.title}</title>
        </Head>
        <ReaderStateScript />
        <ArticleLayout
          bannerAlt={`${frontmatter.title} banner`}
          bannerUrl={frontmatter.bannerUrl}
          date={formattedDate}
          headings={headingCollector.getHeadings()}
          sectionHref="/projects"
          sectionLabel="Projects"
          title={frontmatter.title}
        >
          <MDXContainer>{content}</MDXContainer>
        </ArticleLayout>
      </>
    );
  } catch {
    return notFound();
  }
}

export default ProjectArticle;
