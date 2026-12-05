import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const runtimeEnv = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env;

export default defineConfig({
  base: runtimeEnv?.GITHUB_PAGES === "true" ? "/komekshi-ai/" : "/",
  plugins: [react(), tailwindcss()],
});
