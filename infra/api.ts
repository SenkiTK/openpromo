import { domain } from "./dns";
import { bucket } from "./storage";
import { database } from "./database";

export const urls = new sst.Linkable("Urls", {
  properties: {
    api: "https://api." + domain,
    auth: "https://auth." + domain,
    site: $dev ? "http://localhost:3000" : "https://www." + domain,
    openapi: "https://api." + domain + "/doc",
  },
});

const apiFn = new sst.aws.Function("ApiFn", {
  url: {
    cors: {
      allowCredentials: true,
      allowHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin", "Cache-Control", "X-File-Name"],
      allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
      allowOrigins: ["*"],
      exposeHeaders: ["Set-Cookie"],
      maxAge: "86400 seconds",
    },
  },
  link: [bucket, database],
  handler: "packages/functions/src/api.handler",
});

export const api = new sst.aws.Router("Api", {
  routes: {
    "/*": apiFn.url,
  },
  domain: {
    name: "api." + domain,
    dns: sst.cloudflare.dns(),
  },
});
