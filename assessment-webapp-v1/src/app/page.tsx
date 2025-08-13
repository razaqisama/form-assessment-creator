import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {

  return (
    <div className="h-full w-full flex flex-col justify-between items-center py-4">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold">Asessment Webapp</h1>
        <p className="text-sm text-muted-foreground">
          This is the homepage of the assessment webapp.
        </p>
      </div>
      <div>
        <Link href="/assessment/demo">
          <Button>Start Assessment</Button>
        </Link>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">
          Click the button above to start the assessment.
        </p>
      </div>
    </div>
  );
}
