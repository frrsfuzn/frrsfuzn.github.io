import Image from "next/image";
import { compileMDX } from "next-mdx-remote/rsc";
import Head from "next/head";
import Link from "next/link";
import MDXContainer from "@/components/MDXContainer";
import { IoIosArrowBack } from "react-icons/io";
import { parse, format } from "date-fns";
import { notFound } from "next/navigation";
import { getArticle, getArticleMeta, getArticleSlugs } from "@/utils/mdx";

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
    const { content, frontmatter } = await compileMDX<{
      title: string;
      date: string;
      topics: string;
      description: string;
      bannerUrl: string;
    }>({
      source: source as string,
      options: { parseFrontmatter: true },
    });
    const parsedDate = parse(frontmatter.date, "dd/MM/yyyy", new Date());
    const formattedDate = format(parsedDate, "dd MMMM yyyy");

    return (
      <div className="mx-auto max-w-screen-lg md:px-10">
        <Head>
          <title>{frontmatter.title}</title>
        </Head>
        <div className="sticky top-0 flex h-20 w-full items-center justify-between bg-pampas px-5 text-martinique dark:bg-blackPearl">
          <Link href="/projects">
            <IoIosArrowBack className="text-xl dark:text-arcticParadise" />
          </Link>
          <h3 className="ml-3 truncate text-2xl dark:text-arcticParadise">Projects</h3>
        </div>
        <div>
          <div className="mb-5 flex flex-col items-center justify-center px-2">
            <h1 className="text-2xl lg:text-3xl">{frontmatter.title}</h1>
            <label className="text-sm">{formattedDate}</label>
          </div>
          <Image
            src={frontmatter.bannerUrl}
            width={1280}
            height={480}
            unoptimized
            className="mb-5"
            style={{ objectFit: "cover", aspectRatio: "8 / 3" }}
            alt="project"
          />
          <MDXContainer>{content}</MDXContainer>
        </div>
      </div>
    );
  } catch {
    return notFound();
  }
}

export default ProjectArticle;
