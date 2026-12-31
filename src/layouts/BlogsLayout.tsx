import React, { useLayoutEffect } from "react";
import { Outlet } from "react-router";
import BlogsSidebar from "@/modules/Blogs/components/Sidebar";

const BlogsLayout: React.FC = () => {
  useLayoutEffect(() => {
    document.body.setAttribute("data-theme", "dark");
    return () => document.body.removeAttribute("data-theme");
  }, []);

  return (
    <>
      <BlogsSidebar />
      <Outlet />
    </>
  );
};

export default BlogsLayout;
