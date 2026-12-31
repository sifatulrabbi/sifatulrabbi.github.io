import React from "react";
import { Link } from "react-router";
import { fieldNotes } from "@/content/dossier";
import { postNeighbours, postPath, posts, type Post } from "@/content/posts";
import { profile } from "@/content/profile";
import { mailto, typographic } from "@/modules/Dossier/text";

const Neighbour: React.FC<{ label: string; post: Post }> = ({
  label,
  post,
}) => (
  <p>
    <span>{label}</span>
    <Link to={postPath(post)}>{typographic(post.title)}</Link>
  </p>
);

const PostEnd: React.FC<{ post: Post }> = ({ post }) => {
  const { previous, next } = postNeighbours(posts, post);

  return (
    <footer className="post-end">
      <p className="pen">{fieldNotes.contact}</p>
      <p className="post-contact">
        {profile.name}, <a href={mailto}>{profile.contact.email}</a>
      </p>
      {(previous || next) && (
        <nav className="post-neighbours" aria-label="More field notes">
          {previous && <Neighbour label="Previous post" post={previous} />}
          {next && <Neighbour label="Next post" post={next} />}
        </nav>
      )}
    </footer>
  );
};

export default PostEnd;
