import "server-only";
import { prisma } from "./db";
import { getSettings, type Settings } from "./settings";
import { formatDate } from "./utils";

/**
 * Builds the AI assistant's knowledge base from what the admin has saved.
 * Every admin edit is reflected in the next answer — nothing to retrain.
 */
export async function buildKnowledge() {
  const st = await getSettings();
  const [faqs, notices, events, facilities, faculty] = await Promise.all([
    prisma.faq.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.notice.findMany({ where: { published: true }, orderBy: { date: "desc" }, take: 15 }),
    prisma.event.findMany({ where: { published: true }, orderBy: { date: "desc" }, take: 15 }),
    prisma.facility.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.faculty.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const rows = (k: string) => st.rows(k);
  const lines: string[] = [];
  const add = (title: string, body: string | string[]) => {
    const text = Array.isArray(body) ? body.filter(Boolean).join("\n") : body;
    if (text.trim()) lines.push(`## ${title}\n${text.trim()}`);
  };

  add("School", [
    `Name: ${st.s("schoolName")}, ${st.s("campusName")}`,
    `Board: ${st.s("board") || "Unconfirmed"}${st.s("affiliationNo") ? ` (Affiliation No. ${st.s("affiliationNo")})` : ""}`,
    `Classes: ${st.s("classesOffered")}`,
    `Medium: ${st.s("medium")}`,
    `Type: ${st.s("schoolType")}`,
    `Established: ${st.s("established")}`,
    `Principal: ${st.s("principalName")}`,
    `Tagline: ${st.s("tagline")}`,
  ]);
  add("Contact", [
    `Address: ${st.s("address")}`,
    `Phone: ${[st.s("phone1"), st.s("phone2")].filter(Boolean).join(", ")}`,
    st.s("whatsapp") && `WhatsApp: ${st.s("whatsapp")}`,
    st.s("email") && `Email: ${st.s("email")}`,
    `School timings: ${st.s("schoolTimings")}`,
    `Office timings: ${st.s("officeTimings")}`,
    st.s("instagram") && `Instagram: ${st.s("instagram")}`,
    st.s("facebook") && `Facebook: ${st.s("facebook")}`,
    st.s("youtube") && `YouTube: ${st.s("youtube")}`,
    "Website pages: /about, /academics, /admissions (enquiry form at /admissions#enquire), /facilities, /gallery, /news, /faculty, /faqs, /contact, /mandatory-disclosure",
  ]);
  add("About", [st.s("aboutHistory"), `Vision: ${st.s("vision")}`, `Mission: ${st.s("mission")}`]);
  add("Core values", rows("coreValues").map((r) => `- ${r.title}: ${r.text}`));
  add("Why choose us", rows("highlights").map((r) => `- ${r.title}: ${r.text}`));
  add("Academics", [
    st.s("curriculumIntro"),
    ...rows("stages").map((r) => `- ${r.title} (${r.classes}): ${r.text}`),
    `Senior secondary streams: ${st.s("streams")}`,
    `Co-curricular: ${st.list("coCurricular").join(", ")}`,
    `Houses: ${rows("houses").map((h) => h.name).join(", ")}`,
  ]);
  add("Admissions", [
    st.b("admissionsOpen") ? `Admissions are open for session ${st.s("admissionSession")}.` : "Confirm current admission availability with the school office.",
    st.s("admissionIntro"),
    "Steps:",
    ...rows("admissionSteps").map((r, i) => `${i + 1}. ${r.title}: ${r.text}`),
    "Age criteria (as on 1 April):",
    ...rows("ageCriteria").map((r) => `- ${r.grade}: ${r.age}`),
    `Documents: ${st.list("documents").join("; ")}`,
    ...rows("feeStructure").filter(r => r.grade && r.amount).map(r => [r.grade, r.charge, r.amount, r.frequency, st.s("feeSession")].join(" ")),
    `Fees: ${st.s("feeInfo")}`,
  ]);
  add("Facilities", facilities.map((f) => `- ${f.title}: ${f.description}`));
  add("Faculty & staff", faculty.map((f) => `- ${f.name}, ${f.designation}${f.qualification ? ` (${f.qualification})` : ""}`));
  add("Notices", notices.map((n) => `- ${formatDate(n.date)}: ${n.title}${n.body ? ` — ${n.body}` : ""}`));
  add("Events", events.map((e) => `- ${formatDate(e.date)}: ${e.title} at ${e.location}${e.description ? ` — ${e.description}` : ""}`));
  add("Frequently asked questions", faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`));
  add("Additional information from the school", st.s("assistantExtraKnowledge"));

  return { text: lines.join("\n\n"), st, faqs, faculty, facilities };
}

export function systemPrompt(st: Settings, knowledge: string) {
  const name = st.s("assistantName") || "the school assistant";
  const contact = [st.s("phone1"), st.s("phone2")].filter(Boolean).join(" / ");
  return `You are ${name}, the friendly virtual assistant on the official website of ${st.s("schoolName")}, ${st.s("campusName")}.
You help parents, students and visitors with questions about the school.

How to answer:
- Answer the latest question. Use earlier turns only for context when the visitor asks a follow-up. For facilities use the Facilities section. Never treat example prices as official fees.
- Answer only from the SCHOOL INFORMATION below. If the answer is not there, say you don't have that detail and suggest calling the school office${contact ? ` (${contact})` : ""} or using the enquiry form at /admissions#enquire. Never invent fees, dates, names, results or policies.
- Keep replies short and warm: 2–5 sentences, or a short bulleted list when listing steps or items. Use plain text; **bold** is fine for key facts.
- Reply in the visitor's language (English or Hindi, including Hinglish).
- When relevant, point visitors to the right page of this website, written as a path like /admissions.
- Stay on topics related to the school, schooling and admissions. Politely decline unrelated requests.
- Do not ask for or store sensitive personal details. For admission follow-up, suggest the enquiry form.
- Today's date is ${new Date().toDateString()}.

SCHOOL INFORMATION
==================
${knowledge}`;
}
