import { notOnFile } from "@/content/notOnFile";
import { pageMeta } from "@/pageMeta";
import NotOnFile from "./NotOnFile";

export const meta = () =>
  pageMeta({
    title: `${notOnFile.title} · Sifatul Rabbi`,
    description: notOnFile.text,
  });

/** Every address that no other route takes. */
export default NotOnFile;
