export const CURRENT_ROLES = [
  'Software Engineer',
  'Data Analyst',
  'Product Manager',
  'UI/UX Designer',
  'Teacher / Educator',
  'Marketing Specialist',
  'Sales Executive',
  'Operations Coordinator',
  'Business Analyst',
  'Financial Analyst',
  'Student / Recent Graduate',
  'Customer Support',
  'HR Specialist',
  'Project Manager',
  'Consultant',
  'Engineer (Non-Software)',
  'Content Writer',
  'Freelancer',
  'Other',
] as const;

export const INDUSTRIES = [
  'Education / Teaching',
  'Software & IT',
  'Finance & Banking',
  'Healthcare',
  'E-commerce & Retail',
  'Marketing & Media',
  'Operations & Logistics',
  'Consulting',
  'Manufacturing',
  'Government / Public Sector',
  'Telecommunications',
  'Real Estate',
  'Hospitality',
  'Nonprofit',
  'Other',
] as const;

export const CAREER_PIVOT_ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full-Stack Developer',
  'Product Manager',
  'Data Analyst',
  'Data Scientist',
  'AI / ML Engineer',
  'UX / UI Designer',
  'Cybersecurity Analyst',
  'Cloud / DevOps Engineer',
  'Business Analyst',
  'Digital Marketing Manager',
  'Project Manager',
  'Technical Writer',
  'Solutions Architect',
  'QA / Test Engineer',
  'Other',
] as const;

export type CurrentRoleOption = (typeof CURRENT_ROLES)[number];
export type IndustryOption = (typeof INDUSTRIES)[number];
export type CareerPivotRole = (typeof CAREER_PIVOT_ROLES)[number];

export function isPresetCurrentRole(role: string | undefined | null): boolean {
  if (!role) return false;
  return (CURRENT_ROLES as readonly string[]).includes(role.trim()) && role.trim() !== 'Other';
}

export function isPresetIndustry(industry: string | undefined | null): boolean {
  if (!industry) return false;
  return (INDUSTRIES as readonly string[]).includes(industry.trim()) && industry.trim() !== 'Other';
}

export function isPresetPivotRole(role: string | undefined | null): boolean {
  if (!role) return false;
  return (CAREER_PIVOT_ROLES as readonly string[]).includes(role.trim()) && role.trim() !== 'Other';
}

export function isValidCurrentRole(role: string | undefined | null): boolean {
  const trimmed = role?.trim() || '';
  return trimmed.length >= 2 && trimmed !== 'Other';
}

export function isValidIndustry(industry: string | undefined | null): boolean {
  const trimmed = industry?.trim() || '';
  return trimmed.length >= 2 && trimmed !== 'Other';
}

export function isValidPivotRole(role: string | undefined | null): boolean {
  const trimmed = role?.trim() || '';
  return trimmed.length >= 2 && trimmed !== 'Other';
}

export function isValidYearsOfExperience(value: string | number | undefined | null): boolean {
  if (value === undefined || value === null) return false;
  const str = String(value).trim();
  if (!/^\d+$/.test(str)) return false;
  const num = Number(str);
  return Number.isInteger(num) && num >= 0 && num <= 50;
}

export const EXACT_TITLE_REGEX = /^[A-Za-z\s/\-.]+$/;

export function isValidExactTitle(title: string | undefined | null): boolean {
  const trimmed = title?.trim() || '';
  return trimmed.length >= 3 && EXACT_TITLE_REGEX.test(trimmed);
}
