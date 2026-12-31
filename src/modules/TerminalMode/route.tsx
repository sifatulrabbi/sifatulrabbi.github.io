import React, { useState } from "react";
import { useNavigate } from "react-router";
import { usePageMeta } from "@/hooks/usePageMeta";
import TerminalBody from "./components/TerminalBodyNew";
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

  return <TerminalBody session={session} />;
};

export default TerminalRoute;
