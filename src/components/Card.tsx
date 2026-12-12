import React from "react";
import Image from "next/image";
import Link from "next/link";
import { parse, format } from "date-fns";

interface CardProps {
  title: string;
  desc: string;
  href: string;
  date: string;
  bannerUrl: string;
}

function Card({ title, desc, href, date, bannerUrl }: CardProps) {
  const parsedDate = parse(date, "dd/MM/yyyy", new Date());
  const formattedDate = format(parsedDate, "dd MMMM yyyy");
  return (
    <Link
      href={href}
      className="flex w-full flex-row items-center rounded-lg border border-apricot bg-almond shadow hover:bg-almond hover:text-tabasco dark:border-arcticParadise dark:bg-freinachtBlack dark:hover:bg-blueSplash max-sm:flex-col"
    >
      <Image
        alt="blog image"
        src={bannerUrl}
        width={300}
        height={300}
        unoptimized
        className="h-48 w-48 rounded-t-lg object-cover max-sm:h-36 max-sm:w-full md:rounded-none md:rounded-s-lg"
      />
      <div className="flex flex-col justify-between p-4 leading-normal">
        <h5 className="text-2xl font-bold tracking-tight dark:text-arcticParadise">{title}</h5>
        <label className="text-sm dark:text-pampas">{formattedDate}</label>
        <p className="mb-3 font-normal text-martinique dark:text-arcticParadise">{desc}</p>
      </div>
    </Link>
  );
}

export default Card;
