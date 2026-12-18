import assert from "node:assert/strict";
import { test } from "node:test";
import { schoolAnswer } from "../src/lib/school-answer";

const facts = {
  st: {
    s: (key: string) => ({ principalName: "Dr. Example", phone1: "12345" } as Record<string, string>)[key] ?? "",
    b: () => false,
    rows: () => [],
    list: () => [],
  },
  facilities: [{ title: "Computer labs", description: "Three labs" }, { title: "Library", description: "Books" }],
  faculty: [],
  faqs: [{ question: "What are the fees?", answer: "Contact us for the fee structure." }],
};

test("facilities use published records even after a fee question", () => {
  for (const q of ["What facilities are available?", "What are the facilities?", "What are the facilities in the school?", "School me kya facilities hai?", "स्कूल में क्या सुविधाएँ हैं?"]) {
    const result = schoolAnswer(q, facts, "What are the fees?");
    assert.match(result, /Computer labs/);
    assert.match(result, /Library/);
    assert.doesNotMatch(result, /fee/i);
  }
});

test("specific facilities and staff use the correct records", () => {
  assert.match(schoolAnswer("Tell me about computer labs", facts), /Three labs/);
  assert.doesNotMatch(schoolAnswer("Tell me about computer labs", facts), /Library/);
  assert.match(schoolAnswer("Who is the principal?", facts), /Dr. Example/);
});

test("follow-ups preserve fee context without treating example prices as official", () => {
  assert.match(schoolAnswer("And class 5?", facts, "What are the fees?"), /examples only/);
  const st = { ...facts.st, rows: () => [{ grade: "Class V", charge: "Tuition", amount: "111", frequency: "Monthly" }] };
  assert.match(schoolAnswer("What are the fees?", { ...facts, st }), /111 INR/);
});

test("unverified topics never match generic FAQ words", () => {
  assert.equal(schoolAnswer("What are the lunch options?", facts), "");
  assert.equal(schoolAnswer("What are the?", facts), "");
});
