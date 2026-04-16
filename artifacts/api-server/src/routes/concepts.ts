import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { ExplainConceptBody, ConceptQuizBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/concepts/explain", async (req, res): Promise<void> => {
  const parsed = ExplainConceptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const systemPrompt = `You are an expert educator specializing in ${parsed.data.subject}. 
Provide a comprehensive, university-level explanation of concepts.
Return ONLY valid JSON:
{
  "concept": "concept name",
  "definition": "Clear, precise definition",
  "intuition": "Intuitive understanding without jargon",
  "analogy": "Real-world analogy to understand the concept",
  "workedExample": "Step-by-step worked example",
  "formulas": ["formula1", "formula2"],
  "misconceptions": ["common misconception1", "common misconception2"],
  "relatedConcepts": ["related concept1", "related concept2"]
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Explain the concept: "${parsed.data.concept}" in the context of ${parsed.data.subject}` }
    ]
  });

  let result;
  try {
    const content = completion.choices[0].message.content ?? "{}";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    result = JSON.parse(jsonMatch ? jsonMatch[0] : content);
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  res.json(result);
});

router.post("/concepts/quiz", async (req, res): Promise<void> => {
  const parsed = ConceptQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const systemPrompt = `You are a quiz expert. Generate 4 multiple-choice micro-quiz questions to test understanding of a concept.
Return ONLY valid JSON:
{
  "concept": "concept name",
  "questions": [
    {
      "question": "Question text",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correctAnswer": "A) option1",
      "explanation": "Why this is the correct answer"
    }
  ]
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Create a micro-quiz for the concept: "${parsed.data.concept}"` }
    ]
  });

  let result;
  try {
    const content = completion.choices[0].message.content ?? "{}";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    result = JSON.parse(jsonMatch ? jsonMatch[0] : content);
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  res.json(result);
});

export default router;
