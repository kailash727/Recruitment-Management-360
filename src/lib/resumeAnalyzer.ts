import type {
  CandidateJob,
  CandidateProfile,
  CandidateResumeData,
  ResumeAnalysisResult,
} from "@/types/recruitment";

const SKILL_DICTIONARY = [
  "Product Design",
  "Product Strategy",
  "UX Research",
  "UI/UX",
  "Figma",
  "Design Systems",
  "Prototyping",
  "Accessibility",
  "Facilitation",
  "Wireframing",
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "SQL",
  "PostgreSQL",
  "MongoDB",
  "Data Analysis",
  "Machine Learning",
  "AI",
  "PyTorch",
  "TensorFlow",
  "scikit-learn",
  "LLM",
  "Tableau",
  "Power BI",
  "Excel",
  "Business Intelligence",
  "Project Management",
  "Product Management",
  "Agile",
  "Scrum",
  "Roadmapping",
  "A/B Testing",
  "Security",
  "Compliance",
  "SOC 2",
  "ISO 27001",
  "GDPR",
  "Risk Management",
  "AWS",
  "Docker",
  "Kubernetes",
  "Git",
  "REST API",
  "GraphQL",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "C++",
  "Spring Boot",
  "SaaS",
  "Healthcare",
  "Leadership",
  "Communication",
  "Stakeholder Management",
  "Corporate Legal",
  "Contract Negotiation",
];

function stripRtf(rtf: string): string {
  return rtf
    .replace(/\\par[d]?/g, "\n")
    .replace(/\{\*?\\[^{}]+}|[{}]|\\\n?[A-Za-z]+\n?(?:-?\d+)?[ ]?/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractReadableStrings(raw: string): string {
  // Pull printable ASCII/UTF-8 word runs (helpful for uncompressed PDF/DOC streams)
  const matches = raw.match(/[A-Za-z0-9@.+/#&-]{2,}(?:[ \t]+[A-Za-z0-9@.+/#&,-]{1,}){0,12}/g);
  if (!matches) return "";
  return matches
    .filter((chunk) => /[A-Za-z]{3,}/.test(chunk))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function extractTextFromResumeFile(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return (await file.text()).trim();
  }
  if (lower.endsWith(".rtf")) {
    const raw = await file.text();
    return stripRtf(raw);
  }
  // For .pdf, .doc, .docx read text/printable segments
  const buffer = await file.arrayBuffer();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const decoded = decoder.decode(buffer);
  const readable = extractReadableStrings(decoded);
  if (readable.length >= 60) {
    return readable.slice(0, 12000);
  }
  return "";
}

export function analyzeResumeText(
  rawText: string,
  summaryNote = "",
  fileName = ""
): ResumeAnalysisResult {
  const combined = `${fileName} ${summaryNote} ${rawText}`.trim();
  const lower = combined.toLowerCase();

  const detectedSkills = SKILL_DICTIONARY.filter((skill) => {
    const token = skill.toLowerCase();
    // Avoid false positives on short terms like "AI" or "C++"
    if (token === "ai") {
      return /\b(ai|artificial intelligence|ai\/ml|generative ai|llm)\b/i.test(
        combined
      );
    }
    if (token === "git") {
      return /\bgit\b/i.test(combined);
    }
    if (token === "sql") {
      return /\bsql\b/i.test(combined);
    }
    if (token === "css" || token === "html") {
      return new RegExp(`\\b${token}\\b`, "i").test(combined);
    }
    return lower.includes(token);
  });

  const words = combined.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Detect years of experience
  const yearMatches = combined.match(/(\d+)\+?\s*(?:years|yrs)\b/i);
  const years = yearMatches ? Number(yearMatches[1]) : 0;
  let experienceLevel = "Fresher / Entry";
  if (years >= 5 || /\b(senior|lead|principal|staff|head|manager)\b/i.test(combined)) {
    experienceLevel = "Senior / Lead";
  } else if (years >= 2 || /\b(intermediate|mid-level|associate|engineer|designer|analyst)\b/i.test(combined)) {
    experienceLevel = "Intermediate";
  }

  // ATS / Resume completeness score
  let score = 22;
  if (wordCount >= 40) score += 14;
  if (wordCount >= 120) score += 12;
  if (detectedSkills.length >= 3) score += 14;
  if (detectedSkills.length >= 6) score += 12;
  if (/[@]/.test(combined) || /\b(email|github|linkedin|portfolio)\b/i.test(combined)) {
    score += 10;
  }
  if (/\b(experience|internship|project|education|b\.tech|degree|university|college)\b/i.test(combined)) {
    score += 10;
  }
  if (/\b(\d+%|improved|built|designed|led|launched|developed|managed)\b/i.test(combined)) {
    score += 6;
  }
  const atsScore = Math.min(98, Math.max(28, score));

  const strengths: string[] = [];
  if (detectedSkills.length >= 5) {
    strengths.push(`Strong skill coverage (${detectedSkills.length} key skills detected)`);
  }
  if (/\b(\d+%|improved|increased|reduced|launched|led)\b/i.test(combined)) {
    strengths.push("Includes measurable outcomes and action verbs");
  }
  if (/\b(project|internship|experience)\b/i.test(combined)) {
    strengths.push("Contains hands-on project or work experience context");
  }
  if (strengths.length === 0) {
    strengths.push("Resume file uploaded and indexed for job matching");
  }

  const suggestions: string[] = [];
  if (detectedSkills.length < 5) {
    suggestions.push("Add more role-specific technical & domain keywords to boost job match %");
  }
  if (!/\d+%/.test(combined)) {
    suggestions.push("Include quantifiable metrics (e.g., 'Improved conversion by 18%')");
  }
  if (wordCount < 80) {
    suggestions.push("Paste or expand your resume summary & project highlights for deeper analysis");
  }

  return {
    atsScore,
    detectedSkills,
    experienceLevel,
    wordCount,
    strengths,
    suggestions,
  };
}

const STOP_WORDS = new Set([
  "and",
  "the",
  "for",
  "with",
  "from",
  "your",
  "will",
  "that",
  "this",
  "into",
  "across",
  "closely",
  "years",
  "strong",
  "team",
  "work",
  "role",
  "have",
  "build",
  "lead",
  "own",
  "join",
]);

export function scoreJobAgainstResume(
  job: CandidateJob,
  resume: CandidateResumeData
): {
  matchPercent: number;
  matchedKeywords: string[];
  missingKeywords: string[];
} {
  const resumeText = `${resume.rawText} ${resume.summaryNote} ${resume.analyzed.detectedSkills.join(" ")}`.toLowerCase();
  const resumeSkillsLower = new Set(
    resume.analyzed.detectedSkills.map((s) => s.toLowerCase())
  );

  // Extract meaningful target keywords for this job
  const jobCorpus = `${job.title} ${job.department} ${(job.tags ?? []).join(" ")} ${job.about} ${job.whatYoullDo} ${job.whatYoullBring}`;
  const jobDictionarySkills = SKILL_DICTIONARY.filter((skill) =>
    jobCorpus.toLowerCase().includes(skill.toLowerCase())
  );

  const titleTokens = job.title
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const tagTokens = (job.tags ?? [])
    .map((t) => t.trim())
    .filter(
      (t) =>
        t.length >= 2 &&
        !["full-time", "part-time", "remote", "hybrid", "on-site", "easily apply"].includes(
          t.toLowerCase()
        )
    );

  const targetSkills = Array.from(
    new Set([...jobDictionarySkills, ...tagTokens])
  );

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of targetSkills) {
    const kwLower = kw.toLowerCase();
    if (resumeSkillsLower.has(kwLower) || resumeText.includes(kwLower)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  // Title alignment score (0-30)
  const titleHits = titleTokens.filter((tok) => resumeText.includes(tok)).length;
  const titleScore =
    titleTokens.length > 0 ? Math.round((titleHits / titleTokens.length) * 32) : 12;

  // Skill overlap score (0-52)
  const skillScore =
    targetSkills.length > 0
      ? Math.round((matchedKeywords.length / targetSkills.length) * 52)
      : Math.min(35, resume.analyzed.detectedSkills.length * 6);

  // Experience & ATS richness bonus (0-16)
  let expScore = 8;
  const lvl = resume.analyzed.experienceLevel;
  if (
    (job.experienceLevel === "Expert" && lvl === "Senior / Lead") ||
    (job.experienceLevel === "Intermediate" && lvl !== "Fresher / Entry") ||
    (job.experienceLevel === "Fresher" && lvl === "Fresher / Entry")
  ) {
    expScore = 16;
  } else if (lvl === "Senior / Lead") {
    expScore = 14;
  }

  const rawPercent = Math.min(98, Math.max(18, titleScore + skillScore + expScore));

  return {
    matchPercent: rawPercent,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 5),
  };
}

export function computeProfileCompletion(profile: CandidateProfile): {
  percent: number;
  missingItems: {
    id: string;
    label: string;
    boost: number;
    sectionId: string;
  }[];
} {
  const checks: {
    id: string;
    label: string;
    boost: number;
    done: boolean;
    sectionId: string;
  }[] = [
    {
      id: "photo",
      label: "Add profile photo",
      boost: 5,
      done: Boolean(profile.avatarUrl),
      sectionId: "profile-top",
    },
    {
      id: "phone",
      label: "Verify mobile",
      boost: 4,
      done: Boolean(profile.phoneVerified),
      sectionId: "profile-top",
    },
    {
      id: "birthday",
      label: "Add birthday",
      boost: 4,
      done: Boolean(profile.birthday),
      sectionId: "profile-top",
    },
    {
      id: "preferences",
      label: "Add career preferences",
      boost: 8,
      done: Boolean(
        profile.careerPreferences?.jobType &&
          profile.careerPreferences?.availability &&
          profile.careerPreferences?.preferredLocation
      ),
      sectionId: "section-preferences",
    },
    {
      id: "education",
      label: "Add graduation & school details",
      boost: 8,
      done: Boolean(
        profile.educationDetails?.graduation ||
          profile.educationDetails?.classXII
      ),
      sectionId: "section-education",
    },
    {
      id: "skills",
      label: "Add key skills (3+)",
      boost: 10,
      done: profile.skills.length >= 3,
      sectionId: "section-skills",
    },
    {
      id: "languages",
      label: "Add languages",
      boost: 5,
      done: (profile.languages?.length ?? 0) > 0,
      sectionId: "section-languages",
    },
    {
      id: "internships",
      label: "Add internship details",
      boost: 8,
      done: (profile.internships?.length ?? 0) > 0,
      sectionId: "section-internships",
    },
    {
      id: "projects",
      label: "Add project details",
      boost: 8,
      done: profile.projects.length > 0,
      sectionId: "section-projects",
    },
    {
      id: "summary",
      label: "Add profile summary",
      boost: 8,
      done: profile.bio.trim().length > 20,
      sectionId: "section-summary",
    },
    {
      id: "accomplishments",
      label: "Add accomplishments",
      boost: 6,
      done:
        profile.certifications.length > 0 ||
        (profile.accomplishments?.awards.length ?? 0) > 0 ||
        (profile.accomplishments?.clubs.length ?? 0) > 0,
      sectionId: "section-accomplishments",
    },
    {
      id: "employment",
      label: "Add employment history",
      boost: 10,
      done: profile.workExperience.length > 0,
      sectionId: "section-employment",
    },
    {
      id: "resume",
      label: "Upload & analyze resume",
      boost: 16,
      done: Boolean(profile.resume?.fileName),
      sectionId: "section-resume",
    },
  ];

  const totalEarned = checks.reduce(
    (sum, item) => sum + (item.done ? item.boost : 0),
    0
  );
  const totalPossible = checks.reduce((sum, item) => sum + item.boost, 0);
  const percent = Math.round((totalEarned / totalPossible) * 100);
  const missingItems = checks
    .filter((c) => !c.done)
    .map(({ id, label, boost, sectionId }) => ({ id, label, boost, sectionId }));

  return { percent, missingItems };
}
