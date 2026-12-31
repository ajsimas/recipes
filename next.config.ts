import type { NextConfig } from "next";

const config: NextConfig = {
  // Every page is built ahead of time into plain files.
  output: "export",
  // These two stop `next dev` from adding an AGENTS.md to the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
