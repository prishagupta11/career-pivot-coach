import { NextResponse } from 'next/server';
import { callGeminiStructured } from '@/lib/gemini';
import { FivePartRubric } from '@/types';
import { verifyAuth } from '@/lib/serverAuth';

interface ScoredInterviewResponse {
  rubric: FivePartRubric;
  singleBiggestImprovement: string;
  strongerSampleAnswer: string;
  scores: {
    transferableEvidence: number;
    starStructure: number;
    domainFluency: number;
    concisenessAndImpact: number;
    totalScore: number;
  };
  feedback: {
    strengths: string[];
    improvementAreas: string[];
    suggestedBetterAnswer: string;
  };
}

export async function POST(req: Request) {
  const authResult = await verifyAuth(req);
  if ('response' in authResult) {
    return authResult.response;
  }

  try {
    const body = await req.json();
    const { 
      question, 
      userTranscript, 
      targetRole, 
      currentRole, 
      targetSkill,
      questionType,
      attemptNumber,
      previousScore 
    } = body;

    console.log('[score-interview] received:', {
      question,
      targetRole,
      attemptNumber,
      answerLength: typeof userTranscript === 'string' ? userTranscript.trim().length : 0,
      answerPreview: typeof userTranscript === 'string' ? userTranscript.trim().slice(0, 160) : null,
    });

    if (!userTranscript || typeof userTranscript !== 'string' || !userTranscript.trim()) {
      return NextResponse.json({ error: 'Interview answer transcript is required.' }, { status: 400 });
    }

    const systemInstruction = `You are a rigorous, fair hiring manager and expert interview coach evaluating a candidate who is pivoting from "${currentRole || 'Previous Background'}" to "${targetRole || 'Target Role'}".

You MUST evaluate the candidate's ACTUAL spoken response against this strict, FIXED 5-PART RUBRIC using the FULL 1-5 scale:
1. relevance (1-5): Does the response directly address the specific question asked and align with the target role? (1 = off-topic/non-answer, 3 = partially relevant, 5 = directly & thoroughly answers the exact question). Provide a specific one-sentence reason referencing what the candidate actually said.
2. structure (1-5): Does the response follow a clear, logical framework (e.g. STAR: Situation, Task, Action, Result) with crisp progression? (1 = rambling/fragment, 3 = basic sequence, 5 = crisp STAR arc). Provide a one-sentence reason.
3. specificExamples (1-5): Does the response cite concrete data, metrics, numbers, percentages, or tangible evidence rather than vague generalities? (1 = purely generic/no examples, 3 = some detail without metrics, 5 = concrete examples with measurable outcomes). Provide a one-sentence reason.
4. technicalAccuracy (1-5): Does the response accurately use the technical terminology, methods, and tools expected in the target role (${targetRole || 'the target role'})? (1 = no domain depth/inaccurate, 3 = surface-level terms, 5 = accurate, applied domain mastery). Provide a one-sentence reason.
5. clarity (1-5): Is the articulation concise, well-paced, and clear, free of filler or excessive brevity? (1 = too brief/unclear to evaluate, 3 = understandable but wordy or thin, 5 = concise executive delivery). Provide a one-sentence reason.

Requirements:
- Vary scores honestly across 1-5 based on the actual answer quality, depth, and length. Never default to 3s or generic praise. Short, vague, or off-topic answers MUST receive 1s or 2s.
- Each of the 5 parts MUST have an integer score between 1 and 5 and an exact ONE-SENTENCE reason tailored to the candidate's transcript.
- Calculate totalScore as the exact sum of the 5 parts (ranging 5 to 25). maxScore is 25.
- Provide "singleBiggestImprovement": Exactly one high-impact, actionable recommendation specific to this answer.
- Provide "strongerSampleAnswer": A first-person, highly polished model answer showing how to ace this exact question by leveraging their background.`;

    const prompt = `Candidate & Interview Details:
- Current Career: ${currentRole || 'Previous Background'}
- Target Role: ${targetRole || 'Target Role'}
- Target Skill/Competency Tested: ${targetSkill || 'Core Technical Problem Solving'}
- Question Type: ${questionType || 'technical / behavioral'}
- Attempt Number: ${attemptNumber || 1}${previousScore ? ` (Previous Score: ${previousScore}/25)` : ''}
- Question Asked: "${question}"
- Candidate's Spoken Answer (transcript, ${userTranscript.trim().split(/\s+/).filter(Boolean).length} words):
"${userTranscript}"

Evaluate strictly against the 5-part rubric based ONLY on the transcript above and return JSON matching the specified schema.`;

    const isValidCriterion = (c: unknown): c is { score: number; reason: string } => {
      if (!c || typeof c !== 'object') return false;
      const obj = c as Record<string, unknown>;
      return (
        typeof obj.score === 'number' &&
        Number.isFinite(obj.score) &&
        typeof obj.reason === 'string' &&
        obj.reason.trim().length > 0
      );
    };

    const validateRubricResponse = (data: unknown): boolean => {
      if (!data || typeof data !== 'object') return false;
      const d = data as Record<string, unknown>;
      if (!d.rubric || typeof d.rubric !== 'object') return false;
      const r = d.rubric as Record<string, unknown>;
      return (
        isValidCriterion(r.relevance) &&
        isValidCriterion(r.structure) &&
        isValidCriterion(r.specificExamples) &&
        isValidCriterion(r.technicalAccuracy) &&
        isValidCriterion(r.clarity) &&
        typeof d.singleBiggestImprovement === 'string' &&
        d.singleBiggestImprovement.trim().length > 0 &&
        typeof d.strongerSampleAnswer === 'string' &&
        d.strongerSampleAnswer.trim().length > 0
      );
    };

    const result = await callGeminiStructured<ScoredInterviewResponse>({
      prompt,
      systemInstruction,
      schemaDescription: `{
        "rubric": {
          "relevance": { "score": 1, "reason": "string" },
          "structure": { "score": 1, "reason": "string" },
          "specificExamples": { "score": 1, "reason": "string" },
          "technicalAccuracy": { "score": 1, "reason": "string" },
          "clarity": { "score": 1, "reason": "string" },
          "totalScore": 5,
          "maxScore": 25
        },
        "singleBiggestImprovement": "string",
        "strongerSampleAnswer": "string",
        "scores": {
          "transferableEvidence": 1,
          "starStructure": 1,
          "domainFluency": 1,
          "concisenessAndImpact": 1,
          "totalScore": 4
        },
        "feedback": {
          "strengths": ["string"],
          "improvementAreas": ["string"],
          "suggestedBetterAnswer": "string"
        }
      }`,
      validate: validateRubricResponse
    });

    if (!result.success || !result.data?.rubric) {
      const status = result.error === 'GEMINI_API_KEY_MISSING' ? 503 : 502;
      return NextResponse.json(
        {
          error: result.error || 'SCORING_FAILED',
          friendlyMessage:
            result.friendlyMessage ||
            'Unable to score your interview answer right now. Please check your Gemini API configuration and try again.'
        },
        { status }
      );
    }

    const data = result.data;
    data.rubric.relevance.score = Math.min(5, Math.max(1, Math.round(data.rubric.relevance.score)));
    data.rubric.structure.score = Math.min(5, Math.max(1, Math.round(data.rubric.structure.score)));
    data.rubric.specificExamples.score = Math.min(5, Math.max(1, Math.round(data.rubric.specificExamples.score)));
    data.rubric.technicalAccuracy.score = Math.min(5, Math.max(1, Math.round(data.rubric.technicalAccuracy.score)));
    data.rubric.clarity.score = Math.min(5, Math.max(1, Math.round(data.rubric.clarity.score)));
    data.rubric.maxScore = 25;
    data.rubric.totalScore =
      data.rubric.relevance.score +
      data.rubric.structure.score +
      data.rubric.specificExamples.score +
      data.rubric.technicalAccuracy.score +
      data.rubric.clarity.score;

    // Always consistently populate scores for full backward compatibility
    const total25 = data.rubric.totalScore;
    data.scores = {
      transferableEvidence: typeof data.scores?.transferableEvidence === 'number'
        ? Math.min(5, Math.max(0, Math.round(data.scores.transferableEvidence)))
        : data.rubric.specificExamples.score,
      starStructure: typeof data.scores?.starStructure === 'number'
        ? Math.min(5, Math.max(0, Math.round(data.scores.starStructure)))
        : data.rubric.structure.score,
      domainFluency: typeof data.scores?.domainFluency === 'number'
        ? Math.min(5, Math.max(0, Math.round(data.scores.domainFluency)))
        : data.rubric.technicalAccuracy.score,
      concisenessAndImpact: typeof data.scores?.concisenessAndImpact === 'number'
        ? Math.min(5, Math.max(0, Math.round(data.scores.concisenessAndImpact)))
        : data.rubric.clarity.score,
      totalScore: typeof data.scores?.totalScore === 'number'
        ? Math.min(20, Math.max(0, Math.round(data.scores.totalScore)))
        : Math.round((total25 / 25) * 20)
    };

    return NextResponse.json({
      ...data,
      retried: result.retried,
      source: result.source,
      friendlyMessage: result.friendlyMessage
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: message, friendlyMessage: 'An unexpected error occurred while scoring the interview.' }, { status: 500 });
  }
}
