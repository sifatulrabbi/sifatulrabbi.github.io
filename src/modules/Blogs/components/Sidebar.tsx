import React, { useState } from "react";
import { Link } from "react-router";
import { FaTimes, FaBars, FaGithub } from "react-icons/fa";

const BlogsSidebar: React.FC = () => {
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowSidebar((p) => !p)}
        className="fixed top-6 right-6 max-h-max p-2 text-lg rounded-lg text-slate-300 bg-slate-800 lg:hidden z-[100]"
      >
        {showSidebar ? <FaTimes /> : <FaBars />}
      </button>
      <aside
        className={`z-[100] fixed top-0 left-0 bottom-0 bg-gray-900 min-w-max w-full lg:max-w-[300px] flex flex-col p-6 gap-2 transition-transform duration-300 overflow-y-auto font-display text-sm
                ${showSidebar ? "" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="w-full flex items-start justify-between mb-4">
          <Link to="/blogs">
            <img
              src="/me.jpg"
              alt="Sifatul Rabbi"
              height={50}
              width={50}
              className="rounded-full"
            />
          </Link>
          <button
            onClick={() => setShowSidebar(false)}
            className="p-2 rounded-lg text-slate-300 bg-slate-800 lg:hidden text-lg"
          >
            <FaTimes />
          </button>
        </div>

        <hr className="w-full border-slate-700" />
        <Link
          to="/"
          className="flex min-w-max w-full px-4 py-2 text-slate-300 text-left rounded-lg transition-colors duration-300 hover:bg-slate-800/50"
        >
          Portfolio
        </Link>
        <div className="mt-auto pt-6 flex items-center justify-between font-body text-base">
          <small className="text-slate-300">
            Built with <span className="font-medium">TypeScript</span>
          </small>
          <a
            href="https://github.com/sifatulrabbi/sifatulrabbi.github.io"
            target="_blank"
            rel="noreferrer"
            className="text-slate-200 text-xl"
          >
            <FaGithub />
          </a>
        </div>
      </aside>
    </>
  );
};
export default BlogsSidebar;
