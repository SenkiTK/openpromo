import { domain } from "./dns";
import { urls } from "./api";

export const www = new sst.aws.TanStackStart("WWW", {
  path: "packages/www",
  domain: {
    name: domain,
    dns: sst.cloudflare.dns(),
    redirects: [`www.${domain}`],
  },
  buildCommand: "pnpm build",
  environment: {
    VITE_API_URL: urls.properties.api,
  },
});
