import { LegalPage } from "@/components/sections/LegalPage";
import { cookiePolicy } from "@/data/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description:
    "What cookies and similar technologies the AB core website uses and how to manage them.",
  path: "/cookies",
});

export default function Page() {
  return <LegalPage doc={cookiePolicy} />;
}
