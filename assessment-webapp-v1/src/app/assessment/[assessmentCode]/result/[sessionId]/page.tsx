import { Button } from "@/components/ui/button";
import { apiGet } from "@/lib/api";
import Link from "next/link";

type ResultResponse = {
  assessment: { code: string; title: string };
  session: { id: string; status: string };
  summary: { totalQuestions: number; answeredQuestions: number; likertAverage: number | null };
  answers: Array<{ slug: string; type: string; label: string; order: number; value: unknown }>;
};

async function ResultPage({ params }: { params: Promise<{ assessmentCode: string, sessionId: string }> }) {
  const { assessmentCode, sessionId } = await params;

  const data = await apiGet<ResultResponse>(`/api/assessment/${encodeURIComponent(assessmentCode)}/session/${encodeURIComponent(sessionId)}/result`);

  return (
    <div className="w-full h-full p-4 flex flex-col justify-between items-center gap-6">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-bold">Assessment Results</h1>
        <p className="text-sm text-muted-foreground">{data.assessment.title}</p>
      </div>

      <div className="w-full max-w-xl grid grid-cols-3 gap-4 text-center">
        <div className="p-3 border rounded">
          <div className="text-xs text-muted-foreground">Total Questions</div>
          <div className="text-lg font-semibold">{data.summary.totalQuestions}</div>
        </div>
        <div className="p-3 border rounded">
          <div className="text-xs text-muted-foreground">Answered</div>
          <div className="text-lg font-semibold">{data.summary.answeredQuestions}</div>
        </div>
        <div className="p-3 border rounded">
          <div className="text-xs text-muted-foreground">Likert Avg</div>
          <div className="text-lg font-semibold">{data.summary.likertAverage ?? "-"}</div>
        </div>
      </div>

      <div className="w-full max-w-xl space-y-2">
        <h2 className="text-lg font-semibold">Your Answers</h2>
        <div className="space-y-2">
          {data.answers.map((a) => (
            <div key={a.slug} className="p-3 border rounded">
              <div className="text-sm font-medium">{a.label}</div>
              <div className="text-sm text-muted-foreground break-words">{String(a.value ?? '-')}</div>
            </div>
          ))}
        </div>
      </div>

      <Link className="w-full" href="/"> 
        <Button className="w-full">Home</Button>
      </Link>
    </div>
  );
}

export default ResultPage;