/* Patch or Panic? — shared content. Lecturer answer keys are intentionally NOT included. */

const CALC_URL = "https://nvd.nist.gov/vuln-metrics/cvss/v4-calculator";

/* Live session schedule (minutes from Start). Edit here to retime the session. */
const SCHEDULE = {
  totalMin: 50,
  newsShowSec: 180,
  newsAtMin: [12, 19, 26, 33],
  finalAtMin: 40,
};

const ASSUMPTIONS = [
  "Unless otherwise specified, all initial vulnerabilities are accessible through network requests, require no additional security bypasses or special execution conditions, require no interaction from another user, and have no subsequent system impact.",
  "Initial security intelligence indicates no known exploitation, public proof-of-concept, or readily available exploitation tools for these application-specific vulnerabilities.",
  "You must determine the remaining CVSS metrics yourselves.",
];

const TOKENS = [
  ["red", "Emergency Patch", "Fix one vulnerability today."],
  ["orange", "Urgent Patch", "Fix one additional vulnerability within 24 hours."],
  ["blue", "Scheduled Patch", "Remaining vulnerabilities, within seven days, with temporary mitigations where necessary."],
];

/* Scoring rules shown on the briefing page, in the PDF and in the DOCX.
   **text** = bold, {CALC} = clickable calculator link. */
const SCORE_TERMS = [
  ["CVSS-B", "Base score. Only the 11 Base metrics are set; E, CR, IR and AR stay Not Defined (X)."],
  ["CVSS-BTE", "Final score. The same Base metrics, plus Exploit Maturity (E) and CR, IR, AR."],
];
const SCORING_RULES = [
  "Open the NIST CVSS v4.0 Calculator: {CALC}. Score every vulnerability there yourselves.",
  "The 11 Base metrics start pre-selected (AV:N, AC:L, AT:N, PR:N, UI:N, VC/VI/VA/SC/SI/SA:N). Click every Base metric on purpose. A default value is not an answer.",
  "Do not use AI tools to choose metrics. Do not copy a vector string or score from any other source.",
  "Write a one-line reason for every metric value.",
  "Set the Base metrics only, then take **Screenshot 1**. The score shown is your **CVSS-B**.",
  "Keep those Base metrics, also set E, CR, IR and AR, then take **Screenshot 2**. The score shown is your **CVSS-BTE**.",
  "Leave every other metric (Supplemental, Modified Base) at Not Defined (X).",
  "The calculator labels both scores \"CVSS v4.0 Score\". The vector string and the score stay pinned at the top of the page: each screenshot must show both.",
  "Metric table, vector string, score and screenshots must match. A vulnerability without matching screenshots scores 0 for CVSS accuracy.",
];
function richHTML(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace("{CALC}", `<a href="${CALC_URL}" target="_blank" rel="noopener">${CALC_URL}</a>`);
}

const QUESTIONS = [
  ["Identify", "Is our application affected by this announcement?"],
  ["Assess", "What vulnerability or threat information has changed?"],
  ["Calculate", "What is the CVSS v4.0 score based on the available evidence?"],
  ["Respond", "What patch, code correction, or temporary mitigation is necessary?"],
  ["Prioritize", "Does this change our current remediation order?"],
];

const GROUPS = [
  {
    n: 1, name: "Academic Information System",
    fn: "Managing student records, academic grades, and course registration.",
    assets: "Academic records and student personal information.",
    stack: ["Java 17", "Spring Boot", "PostgreSQL", "Log4j Core 2.14.1"],
    deploy: "Public Internet",
    vulns: [
      ["G1-V1", "Broken Access Control", "Any authenticated student can modify the academic grades of other students. The modification can seriously compromise academic records. No confidential data is disclosed, and availability is unaffected."],
      ["G1-V2", "Information Disclosure", "An unauthenticated visitor can retrieve the complete student database, including sensitive personal information. Data cannot be modified, and services remain operational."],
    ],
    context: "Final grades will be published in three days.",
  },
  {
    n: 2, name: "Employee & Payroll System",
    fn: "Managing employee records, salaries, and monthly payroll.",
    assets: "Salary information, bank account information, and payroll records.",
    stack: ["Java 11", "Spring Boot", "MySQL", "Log4j Core 2.13.3"],
    deploy: "Internal network",
    vulns: [
      ["G2-V1", "Broken Access Control", "An ordinary authenticated employee can retrieve the complete salary and bank account records of other employees. Data cannot be modified."],
      ["G2-V2", "Unauthorized Salary Modification", "An attacker with payroll administrator privileges can bypass an approval restriction and modify employee salaries without authorization. The modifications have serious consequences. No data disclosure or service disruption occurs."],
    ],
    context: "Monthly salary payments will be processed in two days. The application is accessible only through the university's internal routed network.",
  },
  {
    n: 3, name: "Digital Library",
    fn: "Managing books, digital publications, and borrowing transactions.",
    assets: "Digital publications and library transaction records.",
    stack: ["Java 17", "Spring Boot", "PostgreSQL", "Log4j API 2.14.1 with Logback", "Node.js", "Multer 1.4.5-lts.1"],
    deploy: "Public Internet",
    vulns: [
      ["G3-V1", "Unauthorized Document Access", "An unauthenticated visitor can download a limited collection of restricted digital publications. The disclosure has limited consequences. No modification or disruption is possible."],
      ["G3-V2", "Denial of Service", "An unauthenticated visitor can cause the entire library application to become unavailable until an administrator restarts it. No data is disclosed or modified."],
    ],
    context: "The library is currently operating normally, with no major academic deadlines.",
    inventory: "The Java application uses Log4j API with Logback as its logging implementation. Log4j Core is not installed. The Node.js upload service accepts public document submissions.",
  },
  {
    n: 4, name: "Student Admission System",
    fn: "Managing prospective students, admission applications, and document submissions.",
    assets: "Applicant identities and admission decisions.",
    stack: ["React", "Node.js", "Express", "Multer 1.4.5-lts.1", "MongoDB"],
    deploy: "Public Internet",
    vulns: [
      ["G4-V1", "Broken Access Control", "An authenticated applicant can retrieve highly sensitive personal documents belonging to other applicants. Records cannot be modified."],
      ["G4-V2", "Admission Result Manipulation", "An authenticated applicant can modify admission decisions without authorization, causing serious integrity damage. No confidential information is disclosed, and services remain available."],
    ],
    context: "The admission registration period closes in five days. Document uploads are available before login.",
  },
  {
    n: 5, name: "Learning Management System",
    fn: "Managing learning materials, assignments, quizzes, and examinations.",
    assets: "Examination materials, submissions, and learning availability.",
    stack: ["Vue.js", "Node.js", "Express", "Multer 1.4.5-lts.1", "PostgreSQL"],
    deploy: "Public Internet",
    vulns: [
      ["G5-V1", "Examination Data Disclosure", "Any authenticated student can retrieve confidential upcoming examination questions. Data cannot be modified."],
      ["G5-V2", "Assignment Manipulation", "Any authenticated student can modify other students' submitted assignments, seriously compromising their integrity. No confidential data is disclosed, and availability is unaffected."],
    ],
    context: "An online examination involving 2,000 students is scheduled in three days. The file upload middleware is accessible before authentication.",
  },
  {
    n: 6, name: "University Payment System",
    fn: "Processing tuition fees, invoices, and university payments.",
    assets: "Financial transactions and payment records.",
    stack: ["PHP 8.2.12", "Apache", "PHP-CGI", "MySQL"],
    deploy: "Windows Server, Public Internet",
    vulns: [
      ["G6-V1", "Payment Amount Manipulation", "An authenticated student can modify the amount recorded for their tuition payment, causing serious financial record inaccuracies. No data disclosure or service disruption occurs."],
      ["G6-V2", "Information Disclosure", "An unauthenticated visitor can retrieve complete confidential transaction records. Data cannot be modified, and services remain operational."],
    ],
    context: "Tuition payment deadlines are approaching.",
    inventory: "PHP-CGI is reachable through Apache, and the Windows configuration meets the affected code-page conditions in the later PHP advisory.",
  },
  {
    n: 7, name: "University Health Clinic",
    fn: "Managing patient appointments and medical records.",
    assets: "Medical information and clinic service availability.",
    stack: ["PHP 8.1.20", "Apache", "PHP-CGI", "MariaDB"],
    deploy: "Windows Server, Internal network",
    vulns: [
      ["G7-V1", "Unauthorized Medical Record Access", "An ordinary authenticated clinic employee can access all confidential patient records without authorization. No data modification is possible."],
      ["G7-V2", "Appointment Manipulation", "An authenticated patient can modify their own appointment priority without authorization. Other records remain unaffected, and the consequences are limited."],
    ],
    context: "Medical records are highly confidential. The application is accessible only through the internal routed university network.",
    inventory: "PHP-CGI is reachable by internal network users, and Windows uses an affected code-page configuration.",
  },
  {
    n: 8, name: "Student Services Portal",
    fn: "Managing scholarship applications, student complaints, and administrative requests.",
    assets: "Scholarship transactions and confidential student reports.",
    stack: ["Laravel", "PHP 8.2.12", "Nginx", "PHP-FPM", "MySQL"],
    deploy: "Ubuntu Server, Public Internet",
    vulns: [
      ["G8-V1", "Confidential Complaint Disclosure", "An authenticated student can read all confidential complaints submitted by other students. Data cannot be modified, and availability is unaffected."],
      ["G8-V2", "Scholarship Race Condition", "An authenticated student can obtain duplicate scholarship approvals when two requests are processed in a particular overlapping sequence. This seriously damages transaction integrity. No data disclosure or service disruption occurs."],
    ],
    context: "Scholarship applications will be processed next week.",
  },
];

/* Breaking news content is encrypted in assets/news.enc.js (unlocked on live.html with the lecturer passphrase). */
const NEWS_COUNT = 4;

function slug(g) {
  return "group-" + g.n + "-" + g.name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
