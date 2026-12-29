import React, { useEffect } from "react";
import { Outlet } from "react-router";
import BlogsSidebar from "@/modules/Blogs/components/Sidebar";

const BlogsLayout: React.FC = () => {
  useEffect(() => {
    document.body.setAttribute("data-theme", "dark");
  }, []);

  return (
    <>
      <BlogsSidebar />
      <Outlet />
    </>
  );
};

export default BlogsLayout;
