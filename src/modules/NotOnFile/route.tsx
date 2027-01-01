import { notOnFileMeta } from "@/content/notOnFile";
import { pageMeta } from "@/pageMeta";
import NotOnFile from "./NotOnFile";

export const meta = () => pageMeta(notOnFileMeta);

/** Every address that no other route takes. */
export default NotOnFile;
