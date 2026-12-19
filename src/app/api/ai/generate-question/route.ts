import { NextResponse } from 'next/server';
import { callGeminiStructured } from '@/lib/gemini';
import { verifyAuth } from '@/lib/serverAuth';

export interface GeneratedQuestion {
  id: string;
  text: string;
  type: 'technical' | 'behavioral';
  targetSkill: string;
  contextWhy: string;
}

interface QuestionResponse {
  questions: GeneratedQuestion[];
}

export async function POST(req: Request) {
  const authResult = await verifyAuth(req);
  if ('response' in authResult) {
    return authResult.response;
  }

  try {
    const { targetRole, currentRole, roleCategory, exactTitle, company, weakestSkills, type } = await req.json();

    const roleTarget = targetRole || 'Target Role';
    const roleCurrent = [
      exactTitle || currentRole || '',
      roleCategory && roleCategory !== (exactTitle || currentRole) ? `(${roleCategory})` : '',
      company ? `at ${company}` : '',
    ].filter(Boolean).join(' ');
    const gaps = Array.isArray(weakestSkills) && weakestSkills.length > 0 
      ? weakestSkills 
      : ['Applied Problem Solving', 'Domain Terminology & Workflows', 'Quality Validation & Testing', 'Cross-Functional Communication'];

    const systemInstruction = `You are a Principal Hiring Manager and Technical Interviewer specializing in assessing career switchers.
Your job is to generate realistic, high-signal, scenario-based interview questions tailored specifically to a candidate transitioning${roleCurrent ? ` from "${roleCurrent}"` : ''} into "${roleTarget}" and targeting their specific skill gaps: ${gaps.join(', ')}.

Produce a balanced mix of:
1. Technical scenario questions: Concrete, day-on-the-job scenarios (e.g., debugging a production drop, designing a schema/pipeline, reconciling conflicting metrics, securing a cloud endpoint, running an A/B test) that test applied execution in ${gaps.join(', ')}. Avoid generic textbook definitions ("What is X?").
2. Behavioral & transition questions: Realistic stakeholder conflicts, ambiguous trade-offs, and how their background in ${roleCurrent || 'their prior domain'} gives them an unfair advantage in "${roleTarget}".

Each question must clearly state which target skill gap it probes and why it matters in hiring decisions.`;

    const prompt = `Generate 6 realistic, scenario-based interview questions for a candidate pivoting${roleCurrent ? ` from "${roleCurrent}"` : ''} into "${roleTarget}".
Candidate's key skill gaps: ${gaps.join(', ')}.
Requested category: ${type || 'mixed technical and behavioral'}.

Return JSON strictly matching this schema:
{
  "questions": [
    {
      "id": "q-1",
      "text": "The concrete scenario-based question text to ask the candidate",
      "type": "technical" | "behavioral",
      "targetSkill": "Name of the specific skill gap targeted",
      "contextWhy": "One sentence explaining why hiring managers ask this for the target role"
    }
  ]
}

Ensure every question is grounded in realistic "${roleTarget}" scenarios and explicitly probes the candidate's actual skill gaps (${gaps.join(', ')}). Never invent an unrelated role.`;

    const fallbackGenerator = (): QuestionResponse => {
      const topGap1 = gaps[0] || 'Domain Problem Solving';
      const topGap2 = gaps[1] || 'Industry Tooling & Workflow';
      const topGap3 = gaps[2] || 'Quality & Diagnostic Validation';

      return {
        questions: [
          {
            id: `q-tech-1`,
            text: `You're two weeks into a ${roleTarget} role and a core metric drops 18% overnight. Using ${topGap1}, how do you isolate the root cause and communicate next steps?`,
            type: 'technical',
            targetSkill: topGap1,
            contextWhy: `Evaluates applied diagnostic logic and ability to turn ${topGap1} into fast, reliable decisions.`
          },
          {
            id: `q-tech-2`,
            text: `A team hands you incomplete, inconsistent inputs for a high-visibility ${roleTarget} deliverable. Walk me through how you apply ${topGap3} before shipping.`,
            type: 'technical',
            targetSkill: topGap3,
            contextWhy: `Tests quality hygiene standards and defensive engineering/analytical rigor under real-world messiness.`
          },
          {
            id: `q-tech-3`,
            text: `You need to scale a ${roleTarget} workflow using ${topGap2} while balancing speed against maintainability. What trade-offs do you make and why?`,
            type: 'technical',
            targetSkill: topGap2,
            contextWhy: `Validates architectural judgment, tooling trade-offs, and practical execution.`
          },
          {
            id: `q-behav-1`,
            text: roleCurrent
              ? `Tell me about a high-stakes problem you solved in ${roleCurrent} that proves you can ramp up quickly and deliver impact as a ${roleTarget}.`
              : `Why are you pivoting into ${roleTarget}, and what specific project or decision from your past proves you're ready?`,
            type: 'behavioral',
            targetSkill: 'Pivot Rationale & Storytelling',
            contextWhy: `Assesses self-awareness, transferable ownership, and ability to pitch past results in ${roleTarget} terms.`
          },
          {
            id: `q-behav-2`,
            text: `Imagine a senior stakeholder pushes back on your ${roleTarget} recommendation because it contradicts their intuition. How do you align them without escalating?`,
            type: 'behavioral',
            targetSkill: 'Cross-Functional Stakeholder Communication',
            contextWhy: `Determines whether the candidate can bridge technical findings with executive alignment.`
          },
          {
            id: `q-behav-3`,
            text: `Describe a time your initial hypothesis or implementation broke down mid-project. How did you diagnose the failure, recover, and prevent a repeat?`,
            type: 'behavioral',
            targetSkill: 'Root Cause Problem Solving & Resilience',
            contextWhy: `Probes intellectual honesty, debugging discipline, and adaptability under pressure.`
          }
        ]
      };
    };

    const result = await callGeminiStructured<QuestionResponse>({
      prompt,
      systemInstruction,
      schemaDescription: `{ "questions": [{ "id": "string", "text": "string", "type": "technical", "targetSkill": "string", "contextWhy": "string" }] }`,
      fallbackGenerator
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error, friendlyMessage: result.friendlyMessage }, { status: 500 });
    }

    return NextResponse.json(result.data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
