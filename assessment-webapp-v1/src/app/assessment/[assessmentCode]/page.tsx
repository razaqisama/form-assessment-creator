import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";

async function AssessmentPage({ params }: { params: Promise<{ assessmentCode: string }> }) {
  const { assessmentCode } = await params;

  async function startAssessment() {
    "use server";

    const respondentId = randomUUID();

    const baseUrl = process.env.API_URL ?? "http://localhost:4000";
    const response = await fetch(`${baseUrl}/api/assessment/${assessmentCode}/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ respondentId }),
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(errorText || `Failed to start assessment (status ${response.status})`);
    }

    const data: { sessionId: string; firstQuestionSlug: string } = await response.json();
    if (!data?.sessionId || !data?.firstQuestionSlug) {
      throw new Error("Invalid response from server.");
    }

    const cookieStore = await cookies();
    cookieStore.set("assessmentSessionId", data.sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

    redirect(`/assessment/${encodeURIComponent(assessmentCode)}/question/${encodeURIComponent(data.firstQuestionSlug)}`);
  }

  return (
    <div className="w-full h-full p-2 flex flex-col justify-between items-center">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold">Assessment</h1>
        <p className="text-sm text-muted-foreground">
          This is the assessment page.
        </p>
      </div>
      <div className="text-center">
        <h2 className="text-lg font-bold">Instructions</h2>
        <p>
          This is the instructions for the assessment.
        </p>
      </div>
      <div className="text-center">
        <p>If you are ready to start the assessment, please click the button below.</p>
        <form action={startAssessment}>
          <Button type="submit">Start Assessment</Button>
        </form>
      </div>
    </div>
  );
}

export default AssessmentPage;