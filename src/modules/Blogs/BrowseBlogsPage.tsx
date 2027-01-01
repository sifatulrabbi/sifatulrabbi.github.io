import React from "react";
import { fieldNotes } from "@/content/dossier";
import { posts } from "@/content/posts";
import { pageMeta } from "@/pageMeta";
import PostSheet from "./components/PostSheet";
import UpcomingCard from "./components/UpcomingCard";

export const meta = () =>
  pageMeta({
    title: "Blog · Sifatul Rabbi",
    description: fieldNotes.about,
    path: "/blogs",
  });

const BrowseBlogsPage: React.FC = () => {
  return (
    <>
      <header className="notes-head">
        <div className="band-head">
          <span className="dymo">Blog</span>
          <h1 className="desk-title">{fieldNotes.title}</h1>
        </div>
        <p className="notes-about">{fieldNotes.about}</p>
      </header>
      <div className="notes-desk">
        <ol className="posts">
          {posts.map((post) => (
            <li key={post.id}>
              <PostSheet post={post} />
            </li>
          ))}
        </ol>
        {fieldNotes.topics.length > 0 && <UpcomingCard />}
      </div>
    </>
  );
};

export default BrowseBlogsPage;
