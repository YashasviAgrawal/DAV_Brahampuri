import type { Settings } from "./settings";

type Facts = {
  st: Pick<Settings, "s" | "rows" | "list" | "b">;
  facilities: { title: string; description: string }[];
  faculty: { name: string; designation: string }[];
  faqs: { question: string; answer: string }[];
};

function normalize(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{M}\d]+/gu, " ").trim();
}

const titles = /\b(?:principal|director|administrator|coordinator|vice principal)\b/;
const fees = /\b(?:fees?|charges?|tuition|cost|kharcha|fis)\b|फीस|शुल्क/;
const facilities = /\b(?:facilit(?:y|ies|es)|amenities|infrastructure|suvidha\w*)\b|सुविध/;
const itemWords = /\b(?:labs?|library|libraries|computers?|classrooms?|cctv|sports|water|insurance|playground|bank|excursions?|medical|play area|language lab)\b/g;

export function schoolAnswer(question: string, facts: Facts, previous = "") {
  const { st, faculty, faqs } = facts;
  const q = normalize(question);
  const phone = [st.s("phone1"), st.s("phone2")].filter(Boolean).join(" / ");
  const contact = [phone, st.s("email"), "/contact"].filter(Boolean).join("\n");
  const office = "Please confirm with the school office.\n" + contact;
  const answers: string[] = [];
  const add = (value: string) => { if (value) answers.push(value); };
  const list = (items: string[]) => items.map(v => "• " + v).join("\n");
  const followUp = /^(?:and |what about |how about |for )?(?:class |grade )?(?:[ivx]+|\d{1,2}(?:st|nd|rd|th)?|nursery|ukg|prep|play group)(?: only)?$/.test(q);
  const context = followUp ? normalize(previous) : "";
  const asksFees = fees.test(q) || fees.test(context);
  const asksAge = /\b(?:age|umar|eligibility)\b|उम्र|आयु/.test(q + " " + context);
  const asksFacilities = facilities.test(q);
  const transport = /\b(?:bus|buses|transport|transportation)\b|बस सुविधा/.test(q);
  const exact = faqs.find(f => normalize(f.question) === q);

  if (exact && !asksFees && !asksAge && !asksFacilities && !/classes|medium|working days|streams|board|documents/.test(q)) return exact.answer;
  if (asksFees) {
    const rows = st.rows("feeStructure").filter(r => r.grade && r.amount);
    const schedule = rows.map(r => [r.grade, r.charge, r.amount + " INR", r.frequency].filter(Boolean).join(" · "));
    add(schedule.length
      ? ["Fee structure", st.s("feeSession"), list(schedule), "/admissions/fee-structure"].filter(Boolean).join("\n")
      : "Official fee amounts are unavailable. The figures on /admissions/fee-structure are examples only.\n" + office);
    if (/registration|refund/.test(q)) add(st.s("feeInfo"));
  }
  if (transport && !asksFees) {
    add(faqs.find(f => /\btransport\b/i.test(f.question))?.answer || office);
  }
  const terms = (q.match(itemWords) || []).filter((term, _, all) => !/^labs?$/.test(term) || all.length === 1);
  if ((asksFacilities || terms.length) && (!asksFees || /\band\b|और/.test(q)) && !transport) {
    const matches = facts.facilities.filter(f => terms.some(term => {
      const root = term === "libraries" ? "library" : term.replace(/s$/, "");
      return normalize(f.title + " " + f.description).includes(root);
    }));
    if (matches.length) add(list(matches.map(f => f.title + " — " + f.description)) + "\n/facilities");
    else if (asksFacilities && facts.facilities.length) add("School facilities include\n" + list(facts.facilities.map(f => f.title)) + "\n/facilities");
  }
  if (/\b(?:phone|mobile|contact|call|email|e mail|telephone|helpline|sampark)\b|संपर्क|फोन/.test(q)) add(contact);
  if (/\b(?:where|location|address|located|kahan|kaha|map)\b|पता|कहाँ/.test(q) && !asksFees) add(st.s("address") + "\n/contact");
  if (/\b(?:timings?|hours|working days|opening time|closing time|school time|what time|kab khulta)\b|समय/.test(q) && !/exam|test|admission/.test(q)) add(st.s("schoolTimings"));
  if ((titles.test(q) || /प्रधानाचार्य|प्रिंसिपल/.test(q)) && !/phone|email|mobile|contact|salary/.test(q)) {
    const role = q.includes("vice principal") ? "vice principal" : q.match(/director|administrator|coordinator/)?.[0] || "principal";
    const people = faculty.filter(f => normalize(f.designation) === role || (role === "coordinator" && normalize(f.designation).includes(role)));
    if (role === "principal" && st.s("principalName")) add("Principal — " + st.s("principalName"));
    else add(list(people.map(f => f.designation + " — " + f.name)));
  } else if (/\b(?:faculty|teachers|staff|management)\b/.test(q)) {
    add(list(faculty.map(f => f.designation + " — " + f.name)) + "\n/faculty");
  }
  if (/\b(?:established|founded|history|founder|about dav|about the school)\b/.test(q)) add(st.s("aboutHistory"));
  if (/\b(?:streams?|commerce|science|subjects)\b/.test(q) && !asksFees && !terms.length && !/test|primary|middle/.test(q)) add(st.s("streams"));
  if (/\b(?:medium|instruction)\b/.test(q)) add(st.s("medium") + " medium");
  if (/\b(?:board|affiliation|affiliated|cbse|rbse)\b/.test(q)) add(st.s("board") || office);
  if (/\b(?:classes|grades)\b/.test(q) && !asksFees && !asksAge && !terms.length) add(st.s("classesOffered"));
  if (asksAge) add("Age on 1 April\n" + list(st.rows("ageCriteria").map(r => r.grade + " — " + r.age)));
  const docs = /\b(?:documents?|certificates?|paperwork)\b|दस्तावेज/.test(q);
  if (docs) add(list(st.list("documents")) + "\n/admissions");
  if (/\b(?:admissions?|apply|registration|enrol|enroll|dakhila)\b|प्रवेश|एडमिशन/.test(q) && !asksAge && !docs && !asksFees) {
    if (/\b(?:open|closed|deadline|date|last date|seats)\b/.test(q)) {
      add(st.b("admissionsOpen") ? "Admissions are open " + st.s("admissionSession") + ".\n/admissions" : office);
    } else add(list(st.rows("admissionSteps").map(r => r.title + " — " + r.text)) + "\n/admissions#enquire");
  }
  if (answers.length) return [...new Set(answers)].join("\n\n");
  if (exact) return exact.answer;
  if (/^(hi|hello|hey|namaste|नमस्ते)$/.test(q)) return st.s("assistantGreeting");
  return "";
}

export function unavailable(st: Facts["st"]) {
  return ["I couldn't verify that from the school records. Could you rephrase your question or ask the school office?", st.s("phone1"), "/contact"].filter(Boolean).join("\n");
}
