import React, { useEffect } from "react";
import { Link, useParams } from "react-router";
import { marked } from "marked";
import dayjs from "dayjs";
import { postBody } from "@/content/postBodies";
import { postPath, posts, readingMinutes, type Post } from "@/content/posts";
import { usePageMeta } from "@/hooks/usePageMeta";

const NoPost: React.FC = () => {
  usePageMeta({ title: "Blog · Sifatul Rabbi" });

  return (
    <div className="w-full flex flex-col justify-center items-center min-h-[60vh] gap-6">
      <h4 className="text-xl text-slate-300">No article found!</h4>
      Make sure your URL is correct.
      <Link
        to="/blogs"
        className="text-sm text-slate-100 flex items-center gap-1 px-4 py-2 rounded-lg bg-primary-400 lg:hover:bg-primary-600 no-underline transition-colors duration-300"
      >
        Go Back
      </Link>
    </div>
  );
};

const PostPage: React.FC<{ post: Post }> = ({ post }) => {
  usePageMeta({
    title: `${post.title} · Sifatul Rabbi`,
    description: post.summary,
  });

  const body = postBody(post);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [post.id]);

  return (
    <div className="w-full min-h-max py-6 px-8 lg:pl-[332px] 2xl:pl-8 mt-[50px] gap-12 flex flex-col justify-start items-start 2xl:items-center">
      <div className="w-full max-w-4xl flex flex-row text-sm gap-1 items-center text-slate-300">
        <Link to="/blogs" className="min-w-max">
          All blogs
        </Link>
        /
        <Link to={postPath(post)} className="text-primary-400 truncate">
          {post.title}
        </Link>
      </div>

      <article className="w-full max-w-full lg:max-w-4xl text-slate-400 prose-h3:text-slate-300">
        <div className="display-content display-content-dark">
          <h2 style={{ marginTop: 0, marginBottom: "1rem" }}>{post.title}</h2>
          <p style={{ marginTop: 0 }} className="font-display">
            Sifatul Rabbi | {dayjs(post.publishedOn).format("MMM DD, YYYY")} |{" "}
            {readingMinutes(body)} min read
          </p>
          <div className="flex flex-row flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div
          className="display-content display-content-dark prose-table:block prose-table:overflow-x-auto"
          dangerouslySetInnerHTML={{
            __html: marked(body, { async: false }) as string,
          }}
        />
      </article>
    </div>
  );
};

const ReadBlogPage: React.FC = () => {
  const { articleid } = useParams();
  const post = posts.find((p) => p.id === articleid);
  return post ? <PostPage post={post} /> : <NoPost />;
};

export default ReadBlogPage;
