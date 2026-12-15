import React from "react";
import Link from "next/link";
import Section from "@/components/Section";
import Header from "@/components/Header";
import Timeline from "@/components/Timeline";
import Card from "@/components/Card";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { parse } from "date-fns";
import { type Metadata } from "next";

/*
  TODOS:
  - create table of content on article page
  > resources: https://codesandbox.io/p/sandbox/next-mdx-with-table-of-contents-g63o52?file=%2Fpages%2F%5Bpost%5D.tsx%3A1%2C1
*/

export const metadata: Metadata = {
  title: "Mochamad Farras Fauzan",
  description: "a sanctuary for the outpouring of my thoughts",
};

function getBlogs() {
  const files = fs.readdirSync("./src/mdx/blogs");
  const metaBlogs = files.map((filename) => {
    const mdx = fs.readFileSync(path.join("./src/mdx/blogs", filename));
    const { data: frontMatter } = matter(mdx);
    return {
      frontMatter,
      slug: filename.split(".")[0],
    };
  });
  metaBlogs.sort(
    (a, b) =>
      parse(b.frontMatter.date, "dd/MM/yyyy", new Date()).getTime() -
      parse(a.frontMatter.date, "dd/MM/yyyy", new Date()).getTime(),
  );
  return metaBlogs.slice(0, 3);
}

function getProjects() {
  const files = fs.readdirSync("./src/mdx/projects");
  const metaProjects = files.map((filename) => {
    const mdx = fs.readFileSync(path.join("./src/mdx/projects", filename));
    const { data: frontMatter } = matter(mdx);
    return {
      frontMatter,
      slug: filename.split(".")[0],
    };
  });
  metaProjects.sort(
    (a, b) =>
      parse(b.frontMatter.date, "dd/MM/yyyy", new Date()).getTime() -
      parse(a.frontMatter.date, "dd/MM/yyyy", new Date()).getTime(),
  );
  return metaProjects.slice(0, 3);
}

const experiences = [
  {
    date: "January 2025 - Present",
    title: "Senior Frontend Developer at PT. Dans Multi Pro",
    tags: [
      "React",
      "Vite",
      "Module Federation",
      "Tailwind CSS",
      "Framer Motion",
      "Vitest",
      "Cypress",
      "Storybook",
    ],
    description:
      "Architected and implemented a scalable microfrontend architecture for Digital Smart Care (DSC) using React, Vite, and Module Federation. Built and maintained a shared UI and utility library, designed fluid micro-animations with Tailwind CSS and Framer Motion, and established unit and E2E testing with Vitest and Cypress. Standardized UI documentation with Storybook and led a squad through code reviews, architectural decisions, and engineering best practices.",
  },
  {
    date: "January 2023 - January 2025",
    title: "Frontend Developer at PT. Dans Multi Pro",
    tags: ["ReactJS", "NextJS", "TypeScript", "Storybook"],
    description:
      "Enhanced the file chunking mechanism to make large-file uploads significantly faster, implemented NextJS in the dashboard to improve client performance, and introduced Storybook to the mobile site so developers could preview components easily.",
  },
  {
    date: "January 2022 - November 2022",
    title: "Frontend Engineer at Ruangguru",
    tags: ["ReactJS", "NextJS", "ReasonML", "Jenkins"],
    description:
      "Developed Skillacademy discovery features with ReactJS, NextJS, and ReasonML, and created an SEO Category Tree that increased organic search from under 5% to over 10%. Improved content updates via Jenkins, reducing asset adjustment time to under 0.5 days and homepage asset updates from 1 man-week to 0.2 man-week, and helped plan and build Skillacademy Gamification.",
  },
  {
    date: "September 2021 - January 2022",
    title: "Frontend Engineer at Siklus",
    tags: ["ReactJS", "NextJS", "TypeScript", "Material UI"],
    description:
      "Built the user interface for internal tools using ReactJS, NextJS, TypeScript, and Material UI.",
  },
  {
    date: "May 2021 - September 2021",
    title: "Frontend Engineer at Yayasan Anak Bangsa Bisa",
    description: "Participated in Generasi GIGIH by Yayasan Anak Bangsa Bisa.",
  },
];

export default function Home() {
  const metaBlogs = getBlogs();
  const metaProjects = getProjects();
  return (
    <div className="container mx-auto md:px-10">
      <div className="min-lg:px-5 lg:flex lg:justify-between lg:gap-12">
        <Header />
        <main className="max-lg:px-10 lg:w-3/5 lg:pt-20">
          <Section id="about">
            <h2 className="mb-5 text-3xl">About</h2>
            <p>
              Hi! I&apos;m Farras, a Senior Frontend Developer with 4 years of experience building
              scalable web applications. I focus on React, Next.js, TypeScript, and microfrontend
              architecture, with experience creating shared UI libraries, smooth user interactions,
              automated testing, and clear Storybook documentation. I also work with Node.js and
              back-end web development, and enjoy leading squads, reviewing code, and making
              architectural decisions that keep delivery consistent.
            </p>
          </Section>
          <Section id="experiences">
            <h2 className="mb-5 text-3xl">Experiences</h2>
            <Timeline data={experiences} />
          </Section>
          <Section id="blogs">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-3xl">Blogs</h2>
              <Link href={"/blogs"} className="text-tabasco dark:text-arcticParadise">
                See more
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              {metaBlogs.map((metaBlog) => (
                <Card
                  key={metaBlog.slug}
                  title={metaBlog.frontMatter.title}
                  desc={metaBlog.frontMatter.description}
                  href={`/blogs/${metaBlog.slug}`}
                  date={metaBlog.frontMatter.date}
                  bannerUrl={metaBlog.frontMatter.bannerUrl}
                />
              ))}
            </div>
          </Section>
          <Section id="projects">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-3xl">Projects</h2>
              <Link href={"/projects"} className="text-tabasco dark:text-arcticParadise">
                See more
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              {metaProjects.map((metaProject) => (
                <Card
                  key={metaProject.slug}
                  title={metaProject.frontMatter.title}
                  desc={metaProject.frontMatter.description}
                  href={`/projects/${metaProject.slug}`}
                  date={metaProject.frontMatter.date}
                  bannerUrl={metaProject.frontMatter.bannerUrl}
                />
              ))}
            </div>
          </Section>
        </main>
        <div className="sticky bottom-5 mx-auto flex h-10 w-fit max-w-[calc(100%-2.5rem)] items-center gap-4 overflow-x-auto whitespace-nowrap rounded-full border-2 border-casper bg-pampas/30 px-4 text-sm shadow-md backdrop-blur-sm lg:hidden">
          <Link href="#about">About</Link>
          <Link href="#experiences">Experiences</Link>
          <Link href="#blogs">Blogs</Link>
          <Link href="#projects">Projects</Link>
        </div>
      </div>
    </div>
  );
}
