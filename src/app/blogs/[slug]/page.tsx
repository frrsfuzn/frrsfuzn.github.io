import Image from "next/image";
import { compileMDX } from "next-mdx-remote/rsc";
import Head from "next/head";
import Link from "next/link";
import { IoIosArrowBack } from "react-icons/io";
import MDXContainer from "@/components/MDXContainer";
import {parse, format} from 'date-fns';
import { notFound } from 'next/navigation'
import { getArticle, getArticleMeta, getArticleSlugs } from "@/utils/mdx";

type MetadataProps = {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: MetadataProps) {
  try {
    const { slug } = await params;
    const metadata = getArticleMeta('./src/mdx/blogs', slug);
    return {
      title: metadata?.title,
      description: metadata?.description
    }
  } catch (err) {
    notFound();
  }
}

export async function generateStaticParams() {
  const result = getArticleSlugs('./src/mdx/blogs');
  return result;
}

async function ArticlePage({ params }: MetadataProps) {
  try {
    const { slug } = await params;
    const source = getArticle('./src/mdx/blogs', slug);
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
      <div className="max-w-screen-lg md:px-10 mx-auto">
        <Head>
          <title>{frontmatter.title}</title>
        </Head>
        <div className="sticky top-0 px-5 flex w-full h-20 items-center justify-between text-martinique dark:bg-blackPearl bg-pampas">
          <Link href="/blogs">
            <IoIosArrowBack className="text-xl dark:text-arcticParadise" />
          </Link>
          <h3 className="ml-3 text-2xl dark:text-arcticParadise truncate">
            Blogs
          </h3>
        </div>
        <div>
          <div className="flex flex-col justify-center items-center mb-5 px-2">
            <h1 className="text-2xl lg:text-3xl font-bold">{frontmatter.title}</h1>
            <label className="text-sm">{formattedDate}</label>
          </div>
          <Image
            src={frontmatter.bannerUrl}
            width={1280}
            height={480}
            unoptimized
            style={{ objectFit: 'cover', aspectRatio: '8 / 3' }}
            className="mb-5"
            alt="blog"
          />
          <MDXContainer>{content}</MDXContainer>
        </div>
      </div>
    );
  } catch(err) {
    notFound();
  }
 
}

export default ArticlePage;
