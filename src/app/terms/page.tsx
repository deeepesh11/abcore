import { LegalPage } from "@/components/sections/LegalPage";
import { termsOfUse } from "@/data/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Terms & Conditions",
  description:
    "The terms for using the AB core website. Client work is covered by separate written agreements.",
  path: "/terms",
});

export default function Page() {
  return <LegalPage doc={termsOfUse} />;
}
