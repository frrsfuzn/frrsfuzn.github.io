"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AiFillGithub, AiFillLinkedin } from "react-icons/ai";
import { FaSun, FaMoon } from "react-icons/fa";
import { useTheme } from "next-themes";
import GameOfLifeBannerV2 from "./GameOfLifeBannerV2";
import { trackAnalyticsEvent } from "@/utils/analytics";

const GITHUB_URL = "https://github.com/frrsfuzn";
const LINKEDIN_URL = "https://www.linkedin.com/in/mochfarrasfauzan/";

function trackLinkedInConnectClick() {
  trackAnalyticsEvent("social_click", {
    platform: "linkedin",
    link_url: LINKEDIN_URL,
    link_location: "connect_button",
    button_text: "Connect",
  });
}

function trackGitHubClick() {
  trackAnalyticsEvent("social_click", {
    platform: "github",
    link_url: GITHUB_URL,
    link_location: "header_icon",
    button_text: "GitHub",
  });
}

function trackLinkedInIconClick() {
  trackAnalyticsEvent("social_click", {
    platform: "linkedin",
    link_url: LINKEDIN_URL,
    link_location: "header_icon",
    button_text: "LinkedIn",
  });
}

function Header() {
  const { theme, setTheme } = useTheme();
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(true), []);

  return (
    <header className="top-0 flex max-h-screen flex-col justify-between overflow-y-auto max-lg:mb-20 lg:sticky lg:w-2/5">
      <div className="lg:h-screen">
        <div className="mb-3 lg:mt-20">
          <div className="h-60 w-full overflow-hidden">
            <GameOfLifeBannerV2 />
          </div>
          <div className="relative mb-5 flex h-16 items-center justify-end pr-10">
            <div className="absolute -top-12 left-5 h-28 w-28 overflow-hidden rounded-full bg-zinc-500 xl:-top-16 xl:left-10 xl:h-32 xl:w-32">
              <Image alt="profile" src="/images/profile.jpg" width={300} height={300} />
            </div>
            <div className="flex flex-row justify-between">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="mr-2 flex h-10 w-10 items-center justify-center rounded-full bg-blackPearl text-xl text-pampas dark:bg-pampas dark:text-blackPearl"
              >
                {loaded && (theme === "dark" ? <FaSun /> : <FaMoon />)}
              </button>
              <Link
                href={LINKEDIN_URL}
                target="_blank"
                onClick={trackLinkedInConnectClick}
                className="flex h-10 w-32 items-center justify-evenly rounded-3xl bg-nepal px-3 text-pampas hover:font-semibold hover:drop-shadow-md dark:bg-seashellCove"
              >
                <AiFillLinkedin className="mr-1 text-xl" />
                <span className="text-lg">Connect</span>
              </Link>
            </div>
          </div>
          <div className="px-5">
            <h1 className="mb-5 text-4xl font-bold text-tabasco dark:text-arcticParadise">
              Mochamad Farras Fauzan
            </h1>
            <p className="">
              a Software Engineer who interested in Frontend Technology. Experienced in ReactJS,
              React Native, NextJS, JavaScript, TypeScript, ReasonML, GraphQL, Redux, CSS.
            </p>
          </div>
        </div>
        <div className="mb-4 flex flex-col px-5 max-lg:hidden">
          <Link className="text-tabasco hover:font-bold dark:text-arcticParadise" href="#about">
            About
          </Link>
          <Link
            className="text-tabasco hover:font-bold dark:text-arcticParadise"
            href="#experiences"
          >
            Experiences
          </Link>
          <Link className="text-tabasco hover:font-bold dark:text-arcticParadise" href="#blogs">
            Blogs
          </Link>
          <Link className="text-tabasco hover:font-bold dark:text-arcticParadise" href="#projects">
            Projects
          </Link>
        </div>
        <div className="px-5">
          <ul className="flex items-center">
            <li className="mr-4">
              <Link href={GITHUB_URL} target="_blank" onClick={trackGitHubClick}>
                <AiFillGithub className="text-3xl text-nepal dark:text-blueSplash" />
              </Link>
            </li>
            <li className="mr-4">
              <Link href={LINKEDIN_URL} target="_blank" onClick={trackLinkedInIconClick}>
                <AiFillLinkedin className="text-3xl text-nepal dark:text-blueSplash" />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}

export default Header;
