import Card from "@/components/Card";
import Link from "next/link";
import React from "react";
import { IoIosArrowBack } from "react-icons/io";
import { type Metadata } from "next";
import { getMetaArticles } from "@/utils/mdx";

export const metadata: Metadata = {
  title: "Projects",
};

function Projects() {
  const metaProjects = getMetaArticles("./src/mdx/projects");
  return (
    <div className="mx-auto max-w-screen-lg md:px-10">
      <div className="sticky top-0 flex h-20 w-full items-center justify-between bg-pampas px-5 text-martinique dark:bg-blackPearl">
        <Link href="/">
          <IoIosArrowBack className="text-xl dark:text-arcticParadise" />
        </Link>
        <h3 className="ml-3 text-2xl dark:text-arcticParadise">Projects</h3>
      </div>
      <div className="mb-20 flex flex-col gap-4 px-2">
        {metaProjects.map((metaProject) => (
          <Card
            key={metaProject.slug}
            href={`projects/${metaProject.slug}`}
            title={metaProject.frontMatter.title}
            desc={metaProject.frontMatter.description}
            date={metaProject.frontMatter.date}
            bannerUrl={metaProject.frontMatter.bannerUrl}
          />
        ))}
      </div>
    </div>
  );
}

export default Projects;
