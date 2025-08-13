import { cookies } from "next/headers";
import { apiGet } from "@/lib/api";
import type { QuestionType, QuestionMetadata, SelectMetadata, LikertMetadata } from "@app/shared/dist";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

async function QuestionPage({ params }: { params: Promise<{ assessmentCode: string, questionSlug: string }> }) {
  const { assessmentCode, questionSlug } = await params;

  const data = await apiGet<{ question: { slug: string; type: QuestionType; label: string; description: string | null; order: number; metadata: QuestionMetadata | null }, prevSlug: string | null, nextSlug: string | null }>(`/api/assessment/${encodeURIComponent(assessmentCode)}/question/${encodeURIComponent(questionSlug)}`);

  const { question, prevSlug, nextSlug } = data;
  const { slug, type, label, description, metadata } = question;

  async function handleSubmit(formData: FormData) {
    'use server';

    const cookieStore = await cookies();
    const sessionId = cookieStore.get('assessmentSessionId')?.value;
    const nav = String(formData.get('nav') || 'save');
    const value = formData.get('value');
    const baseUrl = process.env.API_URL ?? 'http://localhost:4000';

    if (!sessionId) {
      throw new Error('Session not found. Please restart the assessment.');
    }

    if (value != null && value !== '') {
      const putRes = await fetch(`${baseUrl}/api/assessment/${encodeURIComponent(assessmentCode)}/session/${encodeURIComponent(sessionId)}/question/${encodeURIComponent(slug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ value }),
        cache: 'no-store',
      });
      if (!putRes.ok) {
        const errorText = await putRes.text().catch(() => '');
        throw new Error(errorText || `Failed to save answer (status ${putRes.status})`);
      }
    }

    if (nav === 'save') {
      const submitRes = await fetch(`${baseUrl}/api/assessment/${encodeURIComponent(assessmentCode)}/session/${encodeURIComponent(sessionId)}/submit`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        cache: 'no-store',
      });
      if (!submitRes.ok) {
        const errorText = await submitRes.text().catch(() => '');
        throw new Error(errorText || `Failed to submit assessment (status ${submitRes.status})`);
      }
      redirect(`/assessment/${encodeURIComponent(assessmentCode)}/result/${encodeURIComponent(sessionId)}`);
    }

    if (nav === 'prev' && prevSlug) {
      redirect(`/assessment/${encodeURIComponent(assessmentCode)}/question/${encodeURIComponent(prevSlug)}`);
    }
    if (nav === 'next' && nextSlug) {
      redirect(`/assessment/${encodeURIComponent(assessmentCode)}/question/${encodeURIComponent(nextSlug)}`);
    }
  }

  function renderControl() {
    if (type === 'text') {
      return (
        <input name="value" className="border rounded px-3 py-2 w-full" placeholder={(metadata?.type === 'text' && metadata.config?.placeholder) || ''} />
      );
    }
    if (type === 'select') {
      console.log(metadata);
      const options = (metadata?.type === 'select' ? (metadata.config as SelectMetadata).options : []) || [];
      console.log(options);
      return (
        <select name="value" className="border rounded px-3 py-2 w-full" defaultValue="">
          <option value="">Select...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      );
    }
    if (type === 'likert') {
      const scale = (metadata?.type === 'likert' ? (metadata.config as LikertMetadata).scale : []) || [];
      return (
        <div className="flex gap-2 justify-around w-full">
          {scale.map((n) => (
            <label key={n} className="flex flex-col items-center">
              <input type="radio" name="value" value={n} />
              <span className="text-xs mt-1">{n}</span>
            </label>
          ))}
        </div>
      );
    }
    return null;
  }

  return (
    <form action={handleSubmit} className="w-full h-full flex flex-col justify-between items-center max-w-xl p-4">
      <div>
        <div className="text-2xl font-semibold">Demo Assessment</div>
        {description ? <div className="text-sm text-muted-foreground">{description}</div> : null}
      </div>
      <div className="w-full flex flex-col gap-4 justify-center items-center">
        <label className="text-sm text-muted-foreground">{label}</label>
        {renderControl()}
      </div>
      <div className="w-full flex justify-between">
        <Button variant="outline" name="nav" value="prev" type="submit" disabled={!prevSlug}>Previous</Button>
        <div className="flex gap-2">
          {nextSlug ? (
            <Button name="nav" value="next" type="submit">Next</Button>
          ) : (
            <Button variant="secondary" name="nav" value="save" type="submit">Save</Button>
          )}
        </div>
      </div>
    </form>
  );
}

export default QuestionPage;