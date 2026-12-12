import React from "react";

type TimelineData = {
  date: string;
  title: string;
  tags?: string[];
  description: string;
};

interface TimelineProps {
  data: TimelineData[];
}

function Timeline({ data }: TimelineProps) {
  return (
    <ol className="relative border-s border-martinique dark:border-pampas">
      {data?.map((timeline) => (
        <li key={timeline.date} className="mb-10 ms-4">
          <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full bg-apricot dark:bg-pampas" />
          <time className="mb-1 text-sm font-normal leading-none text-martinique dark:text-blueSplash">
            {timeline.date}
          </time>
          <h3 className="text-lg font-semibold text-tabasco dark:text-arcticParadise">
            {timeline.title}
          </h3>
          <div className="flex w-3/4 flex-wrap gap-1">
            {timeline.tags?.map((tag) => (
              <label
                key={tag}
                className="whitespace-nowrap rounded-md bg-nepal p-0.5 text-sm text-martinique dark:bg-seashellCove dark:text-arcticParadise"
              >
                {tag}
              </label>
            ))}
          </div>
          <p className="mb-4 mt-2 text-base font-normal">{timeline.description}</p>
        </li>
      ))}
    </ol>
  );
}

export default Timeline;
