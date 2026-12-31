import React from "react";
import { Link } from "react-router";
import { FaReadme } from "react-icons/fa6";
import dayjs from "dayjs";
import { postBody } from "@/content/postBodies";
import { postPath, posts, readingMinutes } from "@/content/posts";
import { usePageMeta } from "@/hooks/usePageMeta";

const BrowseBlogsPage: React.FC = () => {
  usePageMeta({ title: "Blog · Sifatul Rabbi" });

  return (
    <div className="w-full min-h-max py-6 px-8 lg:pl-[332px] 2xl:pl-8 mt-[50px] gap-12 flex flex-col justify-start items-start 2xl:items-center">
      {posts.map((post) => (
        <div
          key={post.id}
          className="w-full prose prose-invert max-w-full lg:max-w-4xl prose-slate prose-p:text-slate-200 prose-p:my-4"
        >
          <h3>{post.title}</h3>
          <div className="flex flex-wrap gap-2 text-sm font-display text-slate-400">
            <span className="text-primary-400">{post.category}</span> |
            <span>
              Published At: {dayjs(post.publishedOn).format("MMM DD, YYYY")}
            </span>
            |<span>{readingMinutes(postBody(post))} min read</span>
          </div>
          <p>{post.summary}</p>
          <div className="w-full flex flex-row items-start justify-start flex-wrap gap-2 mt-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="w-full flex flex-row items-center gap-2 mt-6">
            <Link
              to={postPath(post)}
              className="text-sm text-primary-400 lg:hover:text-primary-200 flex items-center gap-1 px-4 py-2 rounded-lg border border-primary-400 lg:hover:border-primary-200 no-underline transition-colors duration-300"
            >
              Read
              <FaReadme className="text-sm -rotate-45" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BrowseBlogsPage;
