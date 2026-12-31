import dayjs from "dayjs";
import { readingMinutes, type Post } from "@/content/posts";

export function postLabels(post: Post, body: string) {
  return {
    published: dayjs(post.publishedOn).format("MMMM D, YYYY"),
    readingTime: `${readingMinutes(body)} min read`,
  };
}
