// AWS Amplify build of the same site the Cloudflare Worker serves. site/ stays the static page as-is
// (publicDir), and src/pages/live/ replaces worker.js for the /live/* endpoints.
import { defineConfig } from "astro/config";
import amplify from "@aws-amplifygen3/adapter-astro";

export default defineConfig({
  output: "server",
  adapter: amplify(),
  publicDir: "./site",
});
