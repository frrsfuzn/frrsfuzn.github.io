import Card from "@/components/Card";
import Link from "next/link";
import React from "react";
import { IoIosArrowBack } from "react-icons/io";
import { type Metadata } from "next";
import { getMetaArticles } from "@/utils/mdx";

export const metadata: Metadata = {
  title: "Blogs",
};

function Blogs() {
  const metaBlogs = getMetaArticles("./src/mdx/blogs");
  return (
    <div className="mx-auto max-w-screen-lg md:px-10">
      <div className="sticky top-0 flex h-20 w-full items-center justify-between bg-pampas px-5 text-martinique dark:bg-blackPearl">
        <Link href="/">
          <IoIosArrowBack className="text-xl dark:text-arcticParadise" />
        </Link>
        <h3 className="ml-3 text-2xl dark:text-arcticParadise">Blogs</h3>
      </div>
      <div className="mb-20 flex flex-col gap-4 px-2">
        {metaBlogs.map((metaBlog) => (
          <Card
            key={metaBlog.slug}
            href={`blogs/${metaBlog.slug}`}
            title={metaBlog.frontMatter.title}
            desc={metaBlog.frontMatter.description}
            date={metaBlog.frontMatter.date}
            bannerUrl={metaBlog.frontMatter.bannerUrl}
          />
        ))}
      </div>
    </div>
  );
}

export default Blogs;
