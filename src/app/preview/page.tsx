import DraftPreview from "@/components/site/DraftPreview";
import { DASHBOARD } from "@/lib/case-studies";
export default function Page() {
  return <DraftPreview ar={false} dashboard={DASHBOARD} />;
}
