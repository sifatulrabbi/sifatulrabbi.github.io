import React from "react";
import { useParams } from "react-router";
import { postBody } from "@/content/postBodies";
import { posts, type Post } from "@/content/posts";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useSectionOnArrival } from "@/hooks/useSectionOnArrival";
import { typographic } from "@/modules/Dossier/text";
import { ContentsCard, FoldedContents } from "./components/Contents";
import NotOnFile from "./components/NotOnFile";
import PostEnd from "./components/PostEnd";
import PostFacts from "./components/PostFacts";
import { postLabels } from "./postLabels";
import { renderPost } from "./renderPost";
import "./post.css";

const PostPage: React.FC<{ post: Post }> = ({ post }) => {
  usePageMeta({
    title: `${post.title} · Sifatul Rabbi`,
    description: post.summary,
  });
  useSectionOnArrival();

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
  const post = posts.find((p) => p.id === articleid);
  return post ? <PostPage key={post.id} post={post} /> : <NotOnFile />;
};

export default ReadBlogPage;
