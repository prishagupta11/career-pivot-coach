import { NextResponse } from 'next/server';
import { callGeminiStructured } from '@/lib/gemini';
import { cleanVoiceTranscript } from '@/lib/voice-cleanup';
import { TransferableSkill } from '@/types';
import { verifyAuth } from '@/lib/serverAuth';

interface ExtractedProfilePayload {
  currentRole: string;
  targetRole: string;
  yearsExperience: number;
  skills: string[];
  tools: string[];
  responsibilities: string[];
  achievements: string[];
  transferableSkills: Array<{
    originalSkill: string;
    translatedSkill: string;
    category: 'Technical' | 'Domain' | 'Soft Skill' | 'Tool';
    rationale: string;
    strengthLevel: 'Foundational' | 'Intermediate' | 'Advanced';
  }>;
}

export async function POST(req: Request) {
  const authResult = await verifyAuth(req);
  if ('response' in authResult) {
    return authResult.response;
  }

  try {
    const body = await req.json();
    const { 
      rawSpeech, 
      speechText, 
      cleanedSpeech: inputCleanedSpeech, 
      currentRole: inputCurrentRole, 
      targetRole: inputTargetRole, 
      yearsExperience: inputYearsExp,
      knownSkills: inputKnownSkills 
    } = body;

    const sourceText = (inputCleanedSpeech || rawSpeech || speechText || '').trim();

    if (!sourceText) {
      return NextResponse.json({ error: 'Background narrative or resume text is required.' }, { status: 400 });
    }

    // Step 1: Ensure we have clean speech (prioritizing cleaned speech if already supplied)
    let finalCleanedSpeech = inputCleanedSpeech?.trim();
    if (!finalCleanedSpeech) {
      const cleanResult = await cleanVoiceTranscript(sourceText, 'Candidate career background');
      finalCleanedSpeech = cleanResult.data.cleanText;
    }

    const systemInstruction = `You are a premier executive career transition strategist and talent assessor for "Career Pivot Coach".
Your goal is to parse a professional's background narrative, resume, and what they already know, and extract a tidy, structured profile while translating their past experience into the currency of their TARGET ROLE.

CRITICAL INSTRUCTIONS:
1. EXTRACT TIDY PROFILE STRICTLY FROM THE CANDIDATE'S TEXT:
   - "currentRole": The candidate's past or current title (e.g., "Accountant", "Senior Computer Science Teacher", "Project Coordinator"). If provided by user, refine or confirm it.
   - "targetRole": The role they are pivoting into. Leave empty ("") UNLESS it is explicitly specified by the user or explicitly stated in the resume/narrative (e.g. in an objective or summary). Do not invent or default to an unmentioned target role.
   - "yearsExperience": Estimate or extract total professional years (integer, e.g. 5).
   - "skills": List 5-8 conceptual, domain, or soft competencies demonstrated or named in their background (e.g., Data Structures, Curriculum Design, Automation Scripting, Technical Mentorship, Stakeholder Communication). Do NOT include programming languages, frameworks, or software platforms here if they belong in "tools".
   - "tools": List specific programming languages, frameworks, libraries, software, or platforms explicitly mentioned or directly used in their text (e.g., Python, C++, SQL, React, Figma, Tableau). Keep "skills" and "tools" strictly disjoint with zero duplicate items. Do NOT invent generic tools like "Microsoft Excel" or "Google Workspace" unless the text mentions them.
   - "responsibilities": 3-5 structured, active-voice responsibilities grounded in their actual day-to-day lines or resume.
   - "achievements": Quantifiable, impact-oriented achievements from their text (highlight numbers, %, improvements). Return [] if none are mentioned.

2. SKILLS TRANSLATOR (MAPPING OLD EXPERIENCE TO TARGET ROLE CURRENCY):
   - Take the portions of old experience and map them into skills that matter in professional modern roles (or the target role if known).
   - For each transferable skill, provide:
     * "originalSkill": The original thing they did in their current/past role.
     * "translatedSkill": The translated skill in modern business currency.
     * "rationale": Why it counts to hiring managers.
     * "category": One of 'Technical' | 'Domain' | 'Soft Skill' | 'Tool'
     * "strengthLevel": 'Foundational' | 'Intermediate' | 'Advanced'

Return strictly a valid JSON object matching the requested schema.`;

    const prompt = `Candidate Transition Context:
- Current / Past Role: ${inputCurrentRole || 'Infer from text'}
- Target Role: ${inputTargetRole || 'Leave empty string "" unless explicitly specified in candidate text'}
- Years of Experience: ${inputYearsExp || 'Infer from text'}
- What they already know / existing skills: ${inputKnownSkills || 'Extract from background'}

Candidate Background Narrative / Resume:
"${finalCleanedSpeech}"

Respond ONLY with this JSON schema:
{
  "currentRole": "string",
  "targetRole": "string",
  "yearsExperience": 5,
  "skills": ["string"],
  "tools": ["string"],
  "responsibilities": ["string"],
  "achievements": ["string"],
  "transferableSkills": [
    {
      "originalSkill": "string",
      "translatedSkill": "string",
      "category": "Technical",
      "rationale": "string",
      "strengthLevel": "Intermediate"
    }
  ]
}`;

    const validateExtractedProfile = (data: unknown): boolean => {
      if (!data || typeof data !== 'object') return false;
      const d = data as Record<string, unknown>;
      return (
        Array.isArray(d.skills) &&
        Array.isArray(d.tools) &&
        Array.isArray(d.responsibilities)
      );
    };

    const result = await callGeminiStructured<ExtractedProfilePayload>({
      prompt,
      systemInstruction,
      schemaDescription: '{ "currentRole": "string", "targetRole": "string", "yearsExperience": 0, "skills": [], "tools": [], "responsibilities": [], "achievements": [], "transferableSkills": [] }',
      validate: validateExtractedProfile
    });

    if (!result.success) {
      const status = result.error === 'GEMINI_API_KEY_MISSING' ? 503 : 502;
      return NextResponse.json(
        { 
          error: result.error || 'EXTRACTION_FAILED', 
          friendlyMessage: result.friendlyMessage || 'Unable to extract profile narrative right now. Please check your Gemini API configuration and try again.' 
        },
        { status }
      );
    }

    const skillsWithIds: TransferableSkill[] = (result.data.transferableSkills || []).map(
      (skill, index: number) => ({
        ...skill,
        id: `ts-${Date.now()}-${index}`
      })
    );

    const safeCurrentRole = (typeof result.data.currentRole === 'string' && result.data.currentRole.trim())
      ? result.data.currentRole.trim()
      : (typeof inputCurrentRole === 'string' && inputCurrentRole.trim() ? inputCurrentRole.trim() : '');

    const safeTargetRole = (typeof result.data.targetRole === 'string' && result.data.targetRole.trim())
      ? result.data.targetRole.trim()
      : (typeof inputTargetRole === 'string' && inputTargetRole.trim() ? inputTargetRole.trim() : '');

    const parsedYears = Number(result.data.yearsExperience);
    const fallbackYears = Number(inputYearsExp);
    const safeYearsExperience = !isNaN(parsedYears) && parsedYears >= 0
      ? parsedYears
      : (!isNaN(fallbackYears) && fallbackYears >= 0 ? fallbackYears : 3);

    const rawTools = Array.isArray(result.data.tools) ? result.data.tools : [];
    const rawSkills = Array.isArray(result.data.skills) ? result.data.skills : [];

    // Case-insensitive deduplication: keep tools unique, then exclude any tool from skills
    const seenTools = new Set<string>();
    const dedupedTools: string[] = [];
    for (const item of rawTools) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seenTools.has(key)) {
        seenTools.add(key);
        dedupedTools.push(trimmed);
      }
    }

    const seenSkills = new Set<string>();
    const dedupedSkills: string[] = [];
    for (const item of rawSkills) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seenTools.has(key) && !seenSkills.has(key)) {
        seenSkills.add(key);
        dedupedSkills.push(trimmed);
      }
    }

    return NextResponse.json({
      cleanedSpeech: finalCleanedSpeech,
      currentRole: safeCurrentRole,
      targetRole: safeTargetRole,
      yearsExperience: safeYearsExperience,
      skills: dedupedSkills,
      tools: dedupedTools,
      responsibilities: Array.isArray(result.data.responsibilities) ? result.data.responsibilities : [],
      achievements: Array.isArray(result.data.achievements) ? result.data.achievements : [],
      transferableSkills: skillsWithIds,
      retried: result.retried,
      source: result.source,
      friendlyMessage: result.friendlyMessage
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json(
      { error: message, friendlyMessage: 'An unexpected error occurred while processing profile extraction.' },
      { status: 500 }
    );
  }
}
