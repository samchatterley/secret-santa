import { getStore } from "@netlify/blobs";
import { createApi, blobAdapter } from "../../lib/api.mjs";
import { createIdeaFinder } from "../../lib/ideas.mjs";

// Gift ideas are only offered when an Anthropic API key is set in the site's environment variables.
const findIdeas = process.env.ANTHROPIC_API_KEY ? createIdeaFinder() : null;
const ideasMonthlyCap = Number(process.env.IDEAS_MONTHLY_CAP) || undefined;

export default async (req) => {
  const store = blobAdapter(getStore({ name: "secret-santa", consistency: "strong" }));
  return createApi(store, { adminEmails: (process.env.ADMIN_EMAILS ?? "").split(","), findIdeas, ideasMonthlyCap })(req);
};

export const config = { path: "/api/*" };
