import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { usePageMeta } from "@/hooks/usePageMeta";

import TerminalModePage from "./index";
import { createTerminalSession } from "./terminalSession";

const TerminalRoute: React.FC = () => {
  const navigate = useNavigate();
  const [session] = useState(() =>
    createTerminalSession({
      exit: () => navigate("/"),
      reload: () => window.location.reload(),
    }),
  );
  usePageMeta({ title: "Terminal · Sifatul Rabbi" });

  useEffect(() => {
    document.body.setAttribute("data-theme", "dark");
    document.body.style.overflow = "auto";
  }, []);

  return <TerminalModePage session={session} />;
};

export default TerminalRoute;
