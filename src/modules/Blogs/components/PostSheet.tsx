import React from "react";
import { Link } from "react-router";
import { postBody } from "@/content/postBodies";
import { postPath, type Post } from "@/content/posts";
import { typographic } from "@/modules/Dossier/text";
import { postLabels } from "../postLabels";

const PostSheet: React.FC<{ post: Post }> = ({ post }) => {
  const { published, readingTime } = postLabels(post, postBody(post));

  return (
    <article className="sheet post-sheet">
      <header className="sheet-head">
        <span>{post.category}</span>
        <time dateTime={post.publishedOn}>{published}</time>
      </header>
      <h2 className="post-title">
        <Link to={postPath(post)}>{typographic(post.title)}</Link>
      </h2>
      <p className="post-summary">{typographic(post.summary)}</p>
      <footer className="post-foot">
        <span>{readingTime}</span>
        <ul className="post-tags" aria-label="Tags">
          {post.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </footer>
    </article>
  );
};

export default PostSheet;
