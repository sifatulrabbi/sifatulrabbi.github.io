import React from "react";
import { useParams, type MetaFunction } from "react-router";
import { fieldNotes } from "@/content/dossier";
import { postBody } from "@/content/postBodies";
import { postPath, posts, type Post } from "@/content/posts";
import { typographic } from "@/modules/Dossier/text";
import { pageMeta } from "@/pageMeta";
import { blogPosting } from "@/structuredData";
import { ContentsCard, FoldedContents } from "./components/Contents";
import NotOnFile from "./components/NotOnFile";
import PostEnd from "./components/PostEnd";
import PostFacts from "./components/PostFacts";
import { postLabels } from "./postLabels";
import { renderPost } from "./renderPost";
import "./post.css";

const findPost = (id?: string) => posts.find((post) => post.id === id);

export const meta: MetaFunction = ({ params }) => {
  const post = findPost(params.articleid);
  const { title, text } = fieldNotes.notOnFile;
  return pageMeta({
    title: `${post?.title ?? title} · Sifatul Rabbi`,
    description: post?.summary ?? text,
    path: post && postPath(post),
    post,
    structuredData: post && blogPosting(post),
  });
};

const PostPage: React.FC<{ post: Post }> = ({ post }) => {
  const body = postBody(post);
  const { published, readingTime } = postLabels(post, body);
  const { html, contents } = renderPost(body);

  return (
    <div className="post-desk">
      {contents.length > 0 && <ContentsCard entries={contents} />}
      <article className="sheet post">
        <header>
          <div className="sheet-head">
            <span>{post.category}</span>
            <time dateTime={post.publishedOn}>{published}</time>
          </div>
          <h1>{typographic(post.title)}</h1>
          <PostFacts readingTime={readingTime} tags={post.tags} />
        </header>
        {contents.length > 0 && <FoldedContents entries={contents} />}
        <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />
        <PostEnd post={post} />
      </article>
    </div>
  );
};

const ReadBlogPage: React.FC = () => {
  const { articleid } = useParams();
  const post = findPost(articleid);
  return post ? <PostPage key={post.id} post={post} /> : <NotOnFile />;
};

export default ReadBlogPage;
