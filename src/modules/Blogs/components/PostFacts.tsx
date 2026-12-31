import React from "react";

const PostFacts: React.FC<{ readingTime: string; tags: readonly string[] }> = ({
  readingTime,
  tags,
}) => (
  <div className="post-facts">
    <span>{readingTime}</span>
    <ul className="post-tags" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  </div>
);

export default PostFacts;
