import React, { useEffect } from "react";
import { Outlet } from "react-router";
import BlogsProvider from "@/modules/Blogs/BlogsProvider";
import BlogsSidebar from "@/modules/Blogs/components/Sidebar";
import { usePageMeta } from "@/hooks/usePageMeta";

const BlogsLayout: React.FC = () => {
  usePageMeta({ title: "Blog · Sifatul Rabbi" });
  useEffect(() => {
    document.body.setAttribute("data-theme", "dark");
  }, []);

  return (
    <BlogsProvider>
      <BlogsSidebar />
      <Outlet />
    </BlogsProvider>
  );
};

export default BlogsLayout;
