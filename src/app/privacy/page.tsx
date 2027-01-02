import { LegalPage } from "@/components/sections/LegalPage";
import { privacyPolicy } from "@/data/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How AB core collects, uses, and protects information shared through its website, contact form, and newsletter.",
  path: "/privacy",
});

export default function Page() {
  return <LegalPage doc={privacyPolicy} />;
}
