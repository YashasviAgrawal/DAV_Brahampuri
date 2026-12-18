/**
 * Fills a new database with starter content.
 * Run: npm run db:seed   (safe to re-run: it only adds content to empty tables)
 *
 * Captions, albums  below were guessed from the photos and
 * are meant to be checked and edited by the school in the admin panel.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const photo = (host: number, path: string) => {
  const base = `https://image${host}.jdomni.in/banner/27102026/${path}`;
  return { url: `${base}.webp`, thumbUrl: `${base}_500X.webp` };
};

const GALLERY = [
  { album: "Yoga & Wellness", caption: "Morning yoga session", ...photo(3, "65/C3/48/F70EF5C5BD644B020A58BE493F_1793088088272") },
  { album: "Yoga & Wellness", caption: "Students practising yoga together", ...photo(3, "3C/ED/AB/ADB22469C0E15757034DBA3E36_1793088098952") },
  { album: "Yoga & Wellness", caption: "Yoga and wellness activity", ...photo(2, "37/22/0D/C51BAA8A20A01A9AC6E84E10E4_1793088110085") },
  { album: "Yoga & Wellness", caption: "Yoga and wellness activity", ...photo(3, "34/8A/34/CA6AC4CA83645BDD69515E9A32_1793088182789") },
  { album: "Yoga & Wellness", caption: "Yoga and wellness activity", ...photo(1, "A4/6A/4F/BFE2F89A4335526C99C91418AC_1793088196847") },
  { album: "Yoga & Wellness", caption: "Yoga and wellness activity", ...photo(2, "73/B0/74/4A449894F346E02D520C717531_1793088211045") },
  { album: "Pre-Primary Celebrations", caption: "Mango Day celebration", ...photo(3, "28/7C/6F/DB4855BAC2F1B3A9EE822493C2_1793096161141") },
  { album: "Pre-Primary Celebrations", caption: "Little ones celebrating together", ...photo(3, "01/D9/10/CAD695D9A4F380A220AA81F73A_1793096172049") },
  { album: "Pre-Primary Celebrations", caption: "Pre-primary celebration", ...photo(2, "BB/6A/01/4F25062720CCA40EB2B1C2B716_1793096184568") },
  { album: "Pre-Primary Celebrations", caption: "Pre-primary celebration", ...photo(3, "C1/3E/AE/FABFF114225C14087781DCE73F_1793096195851") },
  { album: "Pre-Primary Celebrations", caption: "Pre-primary celebration", ...photo(1, "0A/80/5B/4CC8E572EEE122B5E53EDD481A_1793096243823") },
  { album: "Pre-Primary Celebrations", caption: "Pre-primary celebration", ...photo(2, "62/98/86/CFFFEE33D74977A00405D94B6D_1793096354206") },
  { album: "Festivals & Celebrations", caption: "Guru Purnima celebration", ...photo(3, "61/4F/E0/BCC9A31E707D50B4C3B687057B_1793087178723") },
  { album: "Festivals & Celebrations", caption: "Celebrations at school", ...photo(3, "A4/15/1C/D4E7B015B35F615A0F720D0A7A_1793087296410") },
  { album: "Festivals & Celebrations", caption: "Celebrations at school", ...photo(2, "EB/4A/C4/FE2461A143536E8B55E2178619_1793087314756") },
  { album: "Festivals & Celebrations", caption: "Celebrations at school", ...photo(3, "33/CB/F5/B491458A62B71E8ABA833B1E84_1793087327057") },
  { album: "Festivals & Celebrations", caption: "Celebrations at school", ...photo(1, "51/3E/F2/2706CCFEAE2D57041F38E8DA92_1793087347017") },
  { album: "Festivals & Celebrations", caption: "Celebrations at school", ...photo(2, "E5/73/04/35CC869D6EC10556B6F656AF58_1793087390099") },
  { album: "Exhibitions & Activities", caption: "Exhibition: Creativity, Innovation, Learning", ...photo(3, "2E/41/FD/D1F2D5676223032B0C1AD957E1_1793086211432") },
  { album: "Exhibitions & Activities", caption: "Student exhibition", ...photo(1, "EA/D0/D0/4E314BE1DF38A9607E5E93199F_1793086117408") },
  { album: "Exhibitions & Activities", caption: "Student exhibition", ...photo(2, "26/62/DA/E1D9E59E633253E0B9A04F01A4_1793086136255") },
  { album: "Exhibitions & Activities", caption: "Student exhibition", ...photo(3, "C2/99/8D/C1B47EF33F75FB0343E0E4C244_1793086151253") },
];

const FACILITIES = [
  {icon: "Wind",title: "Air-cooled classrooms",description: "The main building has 37 air-cooled classrooms. The branch has 19 air-conditioned classrooms. Each building has an activity hall."},
  {icon: "Monitor",title: "Computer labs",description: "Two labs in the main building have 45 multimedia computers between them. The branch has a third lab."},
  {icon: "BookOpen",title: "Library & reading room",description: "Both campuses have open-shelf libraries where students can choose their own books."},
  {icon: "Projector",title: "Audio-visual room",description: "Teachers use projectors, smart boards and a 3D lab developed with Extramarks."},
  {icon: "ShieldCheck",title: "CCTV surveillance",description: "The campus is monitored by CCTV cameras for the safety of every child."},
  {icon: "Droplets",title: "Safe drinking water",description: "Water coolers fitted with purifiers provide clean, cool drinking water."},
  {icon: "HeartPulse",title: "Health & insurance",description: "Annual medical check-ups for students, and free accident insurance."},
  {icon: "Blocks",title: "Play area for little ones",description: "Child-friendly play equipment for Play Group and Nursery children."},
  {icon: "Monitor",title: "English language lab",description: "The SANAKO lab helps students practise spoken English."},
  {icon: "Landmark",title: "Bank facility",description: "Students can learn to manage a savings account at Punjab National Bank in Brahampuri."},
  {icon: "Flower2",title: "Excursions & picnics",description: "Zoo visits, picnics and educational trips help children learn beyond the classroom."},
  {icon: "Blocks",title: "Sports and games",description: "The school hires Chaugan Stadium for sports and offers coaching. Younger children have swings, slides and a play pool."},
];

const FAQS = [
  {category: "Admissions",question: "Which classes does the school have?",answer: "The school has classes from Play Group to Class XII."},
  {category: "Admissions",question: "Which board is the school affiliated to?",answer: "Please contact the school office for board affiliation details."},
  {category: "Admissions",question: "What is the minimum age for admission?",answer: "On 1 April, children should be 2½ for Play Group, 3 for Nursery, 4 for UKG, 5 for Prep and 6 for Class I."},
  {category: "Admissions",question: "Is there an admission test?",answer: "From Class III, applicants take an oral or written test. Subjects can include English, Hindi, Mathematics and others selected by the school."},
  {category: "Admissions",question: "Which documents are needed for admission?",answer: "See the Admissions page for the full checklist, including birth, medical and address documents and transfer requirements."},
  {category: "Admissions",question: "What are the fees?",answer: "Please contact the school office or send an enquiry through the Admissions page for the current fee structure."},
  {category: "Academics",question: "What is the medium of instruction?",answer: "English is the medium of instruction. Hindi is taught as a language."},
  {category: "Academics",question: "Which streams are offered in Class XI and XII?",answer: "Classes XI and XII offer Science and Commerce. Subject options include Mathematics, Economics, Informatics Practices (I.P.) and Biology. Ask the office which combinations are available for your stream."},
  {category: "Campus",question: "Is transport available?",answer: "Please ask the office about current transport arrangements."},
  {category: "Campus",question: "Is the school co-educational?",answer: "Yes, it is a co-educational day school for boys and girls."},
  {category: "Campus",question: "What are the working days?",answer: "Monday to Saturday, 7:00 am – 5:30 pm. Sunday is closed."},
];

const STAFF = [
  {name: "CA Manoj Kumar Agarwal",designation: "Director",qualification: "Chartered Accountant",sortOrder: 0},
  {name: "Dr. Harita Agarwal",designation: "Principal",qualification: "PhD, MPhil, BEd",sortOrder: 1},
  {name: "Mrs. Susmita Guha",designation: "Vice Principal",qualification: "MSc, BEd",sortOrder: 2},
  {name: "Mrs. Kalpana Yadav",designation: "Assistant Vice Principal",qualification: "MA, BEd",sortOrder: 3},
  {name: "Mr. Ravi Dadhich",designation: "Administrator",qualification: "IPCC, MCom",sortOrder: 4},
  {name: "Mr. Lokesh Kumar",designation: "Class XII Coordinator",qualification: "MA",sortOrder: 5},
  {name: "Mrs. Prabha Shukla",designation: "Class XI Coordinator",qualification: "BSc, MEd",sortOrder: 6},
  {name: "Mrs. Mitali Goswami",designation: "Class X Coordinator",qualification: "MA, BEd",sortOrder: 7},
  {name: "Mrs. Gurvinder Kaur",designation: "Class IX Coordinator",qualification: "BCom",sortOrder: 8},
  {name: "Mrs. Janvi Meharchandani",designation: "Class VIII Coordinator",qualification: "BCom, MBA, PGDCA, BEd",sortOrder: 9},
];

const AWARDS = [
  {year: "2023",title: "Best School in Jaipur",description: "The school reports receiving this honour at the GEA ceremony in Mumbai.",sortOrder: 0},
  {year: "2024",title: "Regional Educational Excellence Award",description: "D.A.V. Group of Schools received this award at the Global School Leaders Consortium Inspire Education Awards in Goa.",sortOrder: 1},
  {year: "2024",title: "Outstanding Educationist of the Year",description: "Director CA Manoj Kumar Agarwal was recognised at the same education awards in Goa.",sortOrder: 2},
];

async function main() {
  const empty = async (n: number, label: string, fn: () => Promise<unknown>) => {
    if (n > 0) return console.log(`• ${label}: already has content, skipped`);
    await fn();
    console.log(`✓ ${label}`);
  };

  await empty(await prisma.galleryImage.count(), "Gallery", () =>
    prisma.galleryImage.createMany({ data: GALLERY.map((g, i) => ({ ...g, sortOrder: i })) }),
  );
  await empty(await prisma.facility.count(), "Facilities", () =>
    prisma.facility.createMany({ data: FACILITIES.map((f, i) => ({ ...f, sortOrder: i })) }),
  );
  await empty(await prisma.faq.count(), "FAQs", () => prisma.faq.createMany({ data: FAQS.map((f, i) => ({ ...f, sortOrder: i })) }));
  await empty(await prisma.faculty.count(), "Faculty", () => prisma.faculty.createMany({ data: STAFF }));
  await empty(await prisma.achievement.count(), "Awards", () => prisma.achievement.createMany({ data: AWARDS }));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
