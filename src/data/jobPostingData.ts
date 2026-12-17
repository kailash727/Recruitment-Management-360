import type {
  JobCustomFieldType,
  JobPageLayout,
  JobTemplate,
} from "@/types/recruitment";

export interface ClientDirectoryItem {
  id: string;
  name: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  city: string;
  province: string;
  country: string;
  postalCode: string;
}

export const CLIENT_DIRECTORY: ClientDirectoryItem[] = [
  {
    id: "client-acme",
    name: "Acme Talent Corp",
    industry: "Technology & Software",
    contactName: "Elena Vance",
    contactEmail: "elena.vance@acmetalent.com",
    city: "Bengaluru",
    province: "Karnataka",
    country: "India",
    postalCode: "560001",
  },
  {
    id: "client-harbor",
    name: "Harbor Health Systems",
    industry: "Healthcare",
    contactName: "Dr. Marcus Sterling",
    contactEmail: "m.sterling@harborhealth.org",
    city: "Seattle",
    province: "Washington",
    country: "United States",
    postalCode: "98101",
  },
  {
    id: "client-atlas",
    name: "Atlas Cloud Solutions",
    industry: "Technology & Software",
    contactName: "Priya Nair",
    contactEmail: "priya.nair@atlascloud.io",
    city: "Austin",
    province: "Texas",
    country: "United States",
    postalCode: "78701",
  },
  {
    id: "client-northstar",
    name: "Northstar Financial Group",
    industry: "Finance & Accounting",
    contactName: "Rohan Mehta",
    contactEmail: "rohan.mehta@northstarfin.com",
    city: "Mumbai",
    province: "Maharashtra",
    country: "India",
    postalCode: "400001",
  },
  {
    id: "client-brightcare",
    name: "BrightCare Family Services",
    industry: "Education & Childcare",
    contactName: "Claire Donovan",
    contactEmail: "claire@brightcare.co",
    city: "Toronto",
    province: "Ontario",
    country: "Canada",
    postalCode: "M5H 2N2",
  },
];

export const RECRUITER_OPTIONS = [
  "Alex Morgan",
  "Kailash N",
  "Jordan Lee",
  "Sarah Jenkins",
  "Maya Patel",
  "Morgan Reed",
];

export const ACCOUNT_MANAGER_OPTIONS = [
  "Kailash N",
  "Alex Morgan",
  "Jordan Lee",
  "Sarah Jenkins",
];

export const INDUSTRY_OPTIONS = [
  "None",
  "Technology & Software",
  "Healthcare",
  "Finance & Accounting",
  "Design & Creative",
  "Education & Childcare",
  "Consulting",
  "E-commerce & Retail",
  "Operations & Logistics",
];

export const JOB_TYPE_OPTIONS = [
  "Full time",
  "Part time",
  "Contract",
  "Internship",
  "Temporary",
];

export const JOB_OPENING_STATUS_OPTIONS = [
  "In-progress",
  "Active",
  "Screening",
  "Interviewing",
  "Offer stage",
  "Waiting for approval",
  "On-hold",
  "Filled",
  "Draft",
  "Cancelled",
];

export const WORK_EXPERIENCE_OPTIONS = [
  "None",
  "Fresher (0-1 years)",
  "1-3 years",
  "3-5 years",
  "5-8 years",
  "8+ years",
];

export const SALARY_RANGE_OPTIONS = [
  "None",
  "₹4,00,000 – ₹7,00,000",
  "₹7,00,000 – ₹12,00,000",
  "₹12,00,000 – ₹20,00,000",
  "$70,000 – $95,000",
  "$95,000 – $125,000",
  "$125,000 – $160,000",
  "$160,000 – $195,000",
];

export const HIRING_PIPELINE_OPTIONS = [
  "Standard Pipeline",
  "Engineering Technical Pipeline",
  "Executive Search Pipeline",
  "High-Volume Screening Pipeline",
  "Campus & Internship Pipeline",
];

export const COUNTRY_OPTIONS = [
  "-None-",
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Germany",
  "Australia",
  "Singapore",
];

export const SKILL_SUGGESTIONS = [
  "React",
  "TypeScript",
  "Next.js",
  "Figma",
  "Design Systems",
  "Financial Accounting",
  "GST & Tax Compliance",
  "Tally / SAP",
  "Patient Care",
  "BLS / ACLS",
  "Clinical Assessment",
  "Childcare & Early Learning",
  "First Aid / CPR",
  "Python",
  "SQL",
  "Product Strategy",
  "Communication",
];

export const DEFAULT_JOB_TEMPLATES: JobTemplate[] = [
  {
    id: "tpl-accountant",
    name: "Accountant",
    category: "Public Job Templates",
    postingTitle: "Accountant",
    industry: "Finance & Accounting",
    jobType: "Full time",
    workExperience: "3-5 years",
    salaryRange: "₹7,00,000 – ₹12,00,000",
    requiredSkills: ["Financial Accounting", "GST & Tax Compliance", "Tally / SAP"],
    summary:
      "Manage day-to-day financial operations, monthly reconciliations, statutory filings, and audit readiness across business units.",
    responsibilities:
      "Prepare monthly balance sheets and P&L statements, reconcile general ledger accounts, and oversee tax compliance.",
    requirements:
      "Bachelor's degree in Accounting or Finance, 3+ years of corporate accounting experience, and proficiency in ERP accounting tools.",
    benefits:
      "Comprehensive health insurance, annual performance bonus, certification reimbursement, and hybrid work flexibility.",
  },
  {
    id: "tpl-registered-nurse",
    name: "Registered Nurse",
    category: "Public Job Templates",
    postingTitle: "Registered Nurse",
    industry: "Healthcare",
    jobType: "Full time",
    workExperience: "1-3 years",
    salaryRange: "$70,000 – $95,000",
    requiredSkills: ["Patient Care", "BLS / ACLS", "Clinical Assessment"],
    summary:
      "Deliver compassionate, evidence-based direct patient care while collaborating closely with physicians and multidisciplinary care teams.",
    responsibilities:
      "Assess patient health conditions, administer medications safely, maintain accurate EHR records, and educate patients and families.",
    requirements:
      "Active RN license, BLS/ACLS certification, strong clinical judgment, and excellent bedside communication skills.",
    benefits:
      "Shift differentials, medical/dental/vision coverage, continuing nursing education stipend, and generous paid time off.",
  },
  {
    id: "tpl-nanny",
    name: "Nanny",
    category: "Public Job Templates",
    postingTitle: "Nanny",
    industry: "Education & Childcare",
    jobType: "Full time",
    workExperience: "1-3 years",
    salaryRange: "₹4,00,000 – ₹7,00,000",
    requiredSkills: ["Childcare & Early Learning", "First Aid / CPR", "Communication"],
    summary:
      "Provide attentive, nurturing daily care, structured learning activities, and a safe environment for children in a private household.",
    responsibilities:
      "Plan age-appropriate educational play, prepare nutritious meals, manage school/activity schedules, and maintain daily parent updates.",
    requirements:
      "Verified childcare experience, Pediatric First Aid & CPR certification, clean background check, and warm, dependable demeanor.",
    benefits:
      "Paid holidays and vacation leave, meal allowance, annual appreciation bonus, and predictable daytime hours.",
  },
  {
    id: "tpl-product-designer",
    name: "Senior Product Designer",
    category: "Public Job Templates",
    postingTitle: "Senior Product Designer",
    industry: "Design & Creative",
    jobType: "Full time",
    workExperience: "5-8 years",
    salaryRange: "$125,000 – $160,000",
    requiredSkills: ["Figma", "Design Systems", "Communication"],
    summary:
      "Lead end-to-end product design from user discovery through polished delivery while evolving reusable design system components.",
    responsibilities:
      "Conduct user research, build interactive prototypes, partner with product and engineering leads, and mentor junior designers.",
    requirements:
      "5+ years of SaaS product design experience, strong systems thinking, and a portfolio of shipped web or mobile products.",
    benefits:
      "Remote-friendly hybrid schedule, home office & learning stipend, full medical coverage, and equity participation.",
  },
  {
    id: "tpl-fullstack-engineer",
    name: "Full Stack Software Engineer",
    category: "Public Job Templates",
    postingTitle: "Full Stack Software Engineer",
    industry: "Technology & Software",
    jobType: "Full time",
    workExperience: "3-5 years",
    salaryRange: "₹12,00,000 – ₹20,00,000",
    requiredSkills: ["React", "TypeScript", "Next.js", "SQL"],
    summary:
      "Build scalable frontend workflows and resilient backend APIs powering high-throughput recruitment and talent intelligence.",
    responsibilities:
      "Architect React/Next.js interfaces, design relational schemas and APIs, write automated tests, and ship iteratively with product teams.",
    requirements:
      "3+ years of TypeScript/React experience, familiarity with REST/GraphQL APIs, and strong debugging and performance tuning habits.",
    benefits:
      "Flexible hybrid work, health insurance for family, L&D budget, and performance-linked bonus.",
  },
];

export const NEW_FIELD_PALETTE: { type: JobCustomFieldType; label: string }[] = [
  { type: "Single Line", label: "Single Line" },
  { type: "Multi-Line", label: "Multi-Line" },
  { type: "Email", label: "Email" },
  { type: "Phone", label: "Phone" },
  { type: "Pick List", label: "Pick List" },
  { type: "Multi-Select", label: "Multi-Select" },
  { type: "Date", label: "Date" },
  { type: "Date/Time", label: "Date/Time" },
  { type: "Number", label: "Number" },
  { type: "Auto-Number", label: "Auto-Number" },
  { type: "Currency", label: "Currency" },
  { type: "Decimal", label: "Decimal" },
  { type: "Percent", label: "Percent" },
  { type: "Long Int", label: "Long Int" },
  { type: "Checkbox", label: "Checkbox" },
  { type: "URL", label: "URL" },
  { type: "Formula", label: "Formula" },
  { type: "Lookup", label: "Lookup" },
  { type: "Tabular", label: "Tabular" },
  { type: "User", label: "User" },
];

export const DEFAULT_JOB_PAGE_LAYOUT: JobPageLayout = {
  id: "standard",
  name: "Standard",
  unusedFields: [],
  sections: [
    {
      id: "sec-job-info",
      title: "Job Opening Information",
      columns: 2,
      fields: [
        { id: "f-posting-title", key: "postingTitle", label: "Posting Title", type: "Single Line", required: true, column: 1, visible: true },
        { id: "f-job-id", key: "jobOpeningId", label: "Job Opening ID", type: "Auto-Number", hiddenOnCreate: true, column: 2, visible: true },
        { id: "f-contact-name", key: "contactName", label: "Contact Name", type: "Lookup", column: 1, visible: true },
        { id: "f-client-name", key: "clientName", label: "Client Name", type: "Lookup", required: true, column: 2, visible: true },
        { id: "f-recruiters", key: "assignedRecruiters", label: "Assigned Recruiter(s)", type: "Single Line", column: 1, visible: true },
        { id: "f-account-mgr", key: "accountManager", label: "Account Manager", type: "Lookup", locked: true, column: 2, visible: true },
        { id: "f-target-date", key: "targetDate", label: "Target Date", type: "Date", required: true, column: 1, visible: true },
        { id: "f-date-opened", key: "dateOpened", label: "Date Opened", type: "Date", column: 2, visible: true },
        { id: "f-status", key: "jobOpeningStatus", label: "Job Opening Status", type: "Option 1", locked: true, column: 1, visible: true },
        { id: "f-job-type", key: "jobType", label: "Job Type", type: "Option 1", column: 2, visible: true },
        { id: "f-industry", key: "industry", label: "Industry", type: "Option 1", required: true, column: 1, visible: true },
        { id: "f-work-exp", key: "workExperience", label: "Work Experience", type: "Option 1", column: 2, visible: true },
        { id: "f-salary", key: "salary", label: "Salary", type: "Option 1", column: 1, visible: true },
        { id: "f-skills", key: "requiredSkills", label: "Required Skills", type: "Multi-Line", column: 2, visible: true },
        { id: "f-pipeline", key: "hiringPipeline", label: "Hiring Pipeline", type: "Option 1", required: true, column: 1, visible: true },
        { id: "f-created-by", key: "createdBy", label: "Created By", type: "Single Line", hiddenOnCreate: true, column: 1, visible: true },
        { id: "f-modified-by", key: "modifiedBy", label: "Modified By", type: "Single Line", hiddenOnCreate: true, column: 2, visible: true },
      ],
    },
    {
      id: "sec-address",
      title: "Address Information",
      columns: 2,
      fields: [
        { id: "f-city", key: "city", label: "City", type: "Single Line", column: 1, visible: true },
        { id: "f-province", key: "province", label: "Province", type: "Single Line", column: 2, visible: true },
        { id: "f-country", key: "country", label: "Country", type: "Option 1", locked: true, column: 1, visible: true },
        { id: "f-postal", key: "postalCode", label: "Postal Code", type: "Single Line", column: 2, visible: true },
      ],
    },
    {
      id: "sec-forecast",
      title: "Forecast Details",
      columns: 2,
      fields: [
        { id: "f-rev-pos", key: "revenuePerPosition", label: "Revenue per Position", type: "Currency", locked: true, column: 1, visible: true },
        { id: "f-exp-rev", key: "expectedRevenue", label: "Expected Revenue", type: "Currency", locked: true, column: 2, visible: true },
        { id: "f-act-rev", key: "actualRevenue", label: "Actual Revenue", type: "Currency", locked: true, column: 1, visible: true },
        { id: "f-miss-rev", key: "missedRevenue", label: "Missed Revenue", type: "Currency", locked: true, column: 2, visible: true },
        { id: "f-num-pos", key: "numberOfPositions", label: "Number of Positions", type: "Number", locked: true, column: 2, visible: true },
      ],
    },
    {
      id: "sec-description",
      title: "Description Information",
      columns: 1,
      fields: [
        { id: "f-desc", key: "jobDescription", label: "Job Description", type: "Rich Text", column: 1, visible: true },
        { id: "f-req", key: "requirements", label: "Requirements", type: "Rich Text", column: 1, visible: true },
        { id: "f-ben", key: "benefits", label: "Benefits", type: "Rich Text", column: 1, visible: true },
      ],
    },
    {
      id: "sec-attachments",
      title: "Attachment Information",
      columns: 1,
      fields: [
        { id: "f-att-summary", key: "jobSummaryAttachment", label: "Job Summary", type: "URL", column: 1, visible: true },
        { id: "f-att-others", key: "otherAttachments", label: "Others", type: "URL", column: 1, visible: true },
      ],
    },
  ],
};

export function generateJobAssistContent(params: {
  postingTitle: string;
  clientName: string;
  industry: string;
  jobType: string;
  workExperience: string;
  skills: string[];
}) {
  const title = params.postingTitle.trim() || "Specialist";
  const client = params.clientName.trim() || "our hiring partner";
  const industry =
    params.industry && params.industry !== "None"
      ? params.industry
      : "modern enterprise operations";
  const exp =
    params.workExperience && params.workExperience !== "None"
      ? params.workExperience
      : "relevant hands-on";
  const skillList =
    params.skills.length > 0
      ? params.skills.join(", ")
      : "cross-functional collaboration, problem solving, and domain execution";

  return {
    summary: `We are looking for a motivated ${title} (${params.jobType || "Full time"}) to join ${client} within ${industry}. In this role, you will own high-impact deliverables, collaborate closely with stakeholders, and drive measurable quality across every milestone.`,
    requirements: `• ${exp} experience in a similar ${title} capacity.\n• Demonstrated expertise in ${skillList}.\n• Strong written and verbal communication with the ability to partner across teams.\n• Proven track record of meeting target timelines with high attention to detail.`,
    benefits: `• Competitive compensation package aligned with experience and impact.\n• Comprehensive medical, wellness, and insurance coverage.\n• Flexible work options, paid leave, and dedicated learning & development support.\n• Collaborative team culture with clear growth pathways.`,
  };
}
