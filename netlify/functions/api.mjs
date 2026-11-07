import { getStore } from "@netlify/blobs";
import { createApi, blobAdapter } from "../../lib/api.mjs";

export default async (req) => {
  const store = blobAdapter(getStore({ name: "secret-santa", consistency: "strong" }));
  return createApi(store, { adminEmails: (process.env.ADMIN_EMAILS ?? "").split(",") })(req);
};

export const config = { path: "/api/*" };
