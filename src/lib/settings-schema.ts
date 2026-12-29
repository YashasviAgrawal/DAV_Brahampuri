/**
 * Every editable block of site text lives here.
 * The admin panel builds its "Site Content" forms from this file, and the
 * AI assistant reads the saved values as its knowledge base.
 *
 * Values marked `placeholder: true` could not be confirmed from public
 * sources when the site was built. The admin dashboard lists them so the
 * school can check and correct them.
 */

const IMG = "https://image3.jdomni.in/banner/27102026";

export type SubField = { name: string; label: string; type?: "text" | "textarea" | "image" };

export type SettingField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "image" | "list" | "boolean";
  help?: string;
  /** for type "list": the fields of each row (a single field named "value" means a plain list of strings) */
  fields?: SubField[];
  default: string | boolean | Record<string, string>[] | string[];
  placeholder?: boolean;
};

export type SettingGroup = { id: string; label: string; description: string; fields: SettingField[] };

export const SETTING_GROUPS: SettingGroup[] = [
  {
    id: "general",
    label: "School Details",
    description: "Name, logo, board and basic facts shown across the site.",
    fields: [
      { key: "schoolName", label: "School name", type: "text", default: "D.A.V. Senior Secondary School" },
      { key: "schoolShortName", label: "Short name (header)", type: "text", default: "D.A.V. Sr. Sec. School" },
      { key: "campusName", label: "Campus / locality", type: "text", default: "Brahampuri, Jaipur" },
      {
        key: "logoUrl",
        label: "Logo image",
        type: "image",
        help: "Leave empty to show the text logo. A transparent PNG looks best.",
        default: "/dav-logo.png",
      },
      { key: "tagline", label: "Tagline", type: "text", default: "Individual attention is our speciality" },
      { key: "established", label: "Year established", type: "text", default: "1993" },
      { key: "board", label: "Board / affiliation", type: "text", default: "" },
      { key: "affiliationNo", label: "affiliation number", type: "text", default: "", placeholder: true },
      { key: "classesOffered", label: "Classes offered", type: "text", default: "Play Group to Class XII" },
      { key: "medium", label: "Medium of instruction", type: "text", default: "English" },
      { key: "schoolType", label: "School type", type: "text", default: "Co-educational day school" },
      { key: "principalName", label: "Principal's name", type: "text", default: "Dr. Harita Agarwal" },
      {
        key: "metaDescription",
        label: "Search engine description",
        type: "textarea",
        default:
          "D.A.V. Senior Secondary School, Brahampuri, Jaipur — an English-medium, co-educational school from Play Group to Class XII, known for individual attention, strong values and joyful learning.",
      },
    ],
  },
  {
    id: "contact",
    label: "Contact & Social",
    description: "Address, phone numbers, email, timings and social media links.",
    fields: [
      { key: "address", label: "Address", type: "textarea", default: "Plot No. 16, near PNB Bank, Agrasain Colony, Brahampuri Khurra, Jaipur, Rajasthan" },
      { key: "phone1", label: "Phone 1", type: "text", default: "0141-2411253" },
      { key: "phone2", label: "Phone 2", type: "text", default: "0141-2410269" },
      { key: "whatsapp", label: "WhatsApp number (with country code, digits only)", type: "text", default: "", placeholder: true },
      { key: "email", label: "Email", type: "text", default: "davschool@gmail.com" },
      { key: "schoolTimings", label: "School timings", type: "text", default: "Monday to Saturday, 7:00 am – 5:30 pm" },
      { key: "officeTimings", label: "Office timings", type: "text", default: "" },
      { key: "mapQuery", label: "Google Maps search text", type: "text", help: "Used for the map on the Contact page.", default: "D.A.V. Senior Secondary School, Plot No. 16, near PNB Bank, Agrasain Colony, Brahampuri Khurra, Jaipur, Rajasthan" },
      { key: "instagram", label: "Instagram link", type: "text", default: "https://www.instagram.com/davbrahampuri50/" },
      { key: "facebook", label: "Facebook link", type: "text", default: "https://www.facebook.com/Davschool-Brahampuri-103081354882294/" },
      { key: "youtube", label: "YouTube link", type: "text", default: "", placeholder: true },
    ],
  },
  {
    id: "home",
    label: "Home Page",
    description: "Hero slider, highlights, numbers and welcome text on the home page.",
    fields: [
      { key: "admissionBanner", label: "Top announcement strip", type: "text", default: "" },
      {
        key: "heroSlides",
        label: "Hero slides",
        type: "list",
        fields: [
          { name: "image", label: "Image", type: "image" },
          { name: "title", label: "Heading" },
          { name: "subtitle", label: "Sub-heading", type: "textarea" },
        ],
        default: [
          { image: `${IMG}/65/C3/48/F70EF5C5BD644B020A58BE493F_1793088088272.webp`, title: "Where every child is seen, heard and nurtured", subtitle: "An English-medium school in the heart of Brahampuri, Jaipur — from Play Group to Class XII." },
          { image: `${IMG}/2E/41/FD/D1F2D5676223032B0C1AD957E1_1793086211432.webp`, title: "Curiosity, creativity and confidence", subtitle: "Exhibitions, projects and activities that turn classroom ideas into real understanding." },
          { image: `${IMG}/28/7C/6F/DB4855BAC2F1B3A9EE822493C2_1793096161141.webp`, title: "Joyful early years", subtitle: "Play-way learning, celebrations and caring teachers for our youngest learners." },
          { image: `${IMG}/61/4F/E0/BCC9A31E707D50B4C3B687057B_1793087178723.webp`, title: "Rooted in values", subtitle: "Respect for teachers, culture and tradition is part of everyday life at DAV." },
        ],
      },
      {
        key: "stats",
        label: "Numbers strip",
        type: "list",
        fields: [
          { name: "value", label: "Number" },
          { name: "label", label: "Label" },
        ],
        default: [
          { value: "1993", label: "Senior secondary school founded" },
          { value: "PG–XII", label: "Play Group to Class XII" },
          { value: "3", label: "Computer labs" },
          { value: "2", label: "Senior secondary streams" },
        ],
      },
      { key: "showVisitorCounter", label: "Show the visitor counter on the website", type: "boolean", help: "Shown at the end of the numbers strip and in the footer.", default: true },
      { key: "visitorCounterStart", label: "Visitor counter starts from", type: "text", help: "Every new visitor is added to this number. The admin analytics always show the real figures.", default: "100000" },
      { key: "visitorCounterLabel", label: "Visitor counter label", type: "text", default: "Website visitors" },
      { key: "welcomeTitle", label: "Welcome heading", type: "text", default: "Welcome to D.A.V. Senior Secondary School" },
      {
        key: "welcomeText",
        label: "Welcome text",
        type: "textarea",
        default:
          "Our school in Brahampuri, Jaipur, welcomes children from Play Group through Class XII. The early years begin with bag-free play. As students grow, they use smart classrooms, practise spoken English in the language lab and learn to build websites.\n\nIn Classes XI and XII, students choose between Science and Commerce.",
      },
      {
        key: "highlights",
        label: "Why choose us (cards)",
        type: "list",
        fields: [
          { name: "title", label: "Title" },
          { name: "text", label: "Text", type: "textarea" },
        ],
        default: [
          { title: "Individual attention", text: "Small, well-managed classes where teachers know every child by name, strength and need." },
          { title: "Science and Commerce", text: "Senior secondary students choose from subjects including Biology, Economics and Informatics Practices." },
          { title: "Values & culture", text: "Celebrations, yoga and assemblies that build discipline, respect and Indian values." },
          { title: "Safe campus", text: "CCTV surveillance, clean drinking water, annual medical check-ups and accident insurance." },
        ],
      },
    ],
  },
  {
    id: "about",
    label: "About Us",
    description: "History, vision, mission, values and the principal's message.",
    fields: [
      {
        key: "aboutHistory",
        label: "About the school",
        type: "textarea",
        default:
          "Mrs. Dayawanti Gupta founded D.A.V. Montessori School in 1972. In 1993, the late Mrs. Meenu Agarwal established D.A.V. Senior Secondary School. Today, the group runs three schools in Brahampuri, Jaipur.\n\nThe Montessori school is at 14, Indrapuri Colony. The senior secondary school and the second-shift primary school share 16, Agrasain Colony. English is the main teaching language, with Hindi and Sanskrit also part of the curriculum.",
      },
      { key: "vision", label: "Vision", type: "textarea", default: "To nurture responsible, confident and compassionate citizens who carry the light of knowledge and good values into every walk of life." },
      { key: "mission", label: "Mission", type: "textarea", default: "To give every child individual attention, a strong academic foundation, opportunities to explore talents beyond the classroom, and an environment that respects culture, discipline and kindness." },
      {
        key: "coreValues",
        label: "Core values",
        type: "list",
        fields: [
          { name: "title", label: "Value" },
          { name: "text", label: "Description", type: "textarea" },
        ],
        default: [
          { title: "Knowledge", text: "Curiosity and a love for learning." },
          { title: "Discipline", text: "Punctuality, responsibility and self-control." },
          { title: "Respect", text: "For teachers, parents, peers and our culture." },
          { title: "Service", text: "Kindness and care for the community." },
          { title: "Excellence", text: "Doing our best in studies, sports and the arts." },
        ],
      },
      { key: "principalPhoto", label: "Principal's photo", type: "image", default: "/dav-principal.png" },
      {
        key: "principalMessage",
        label: "Principal's message",
        type: "textarea",
        placeholder: true,
        default:
          "Dr. Harita Agarwal welcomes parents as partners in their children’s education. She highlights the role of computers, audiovisual teaching and ongoing teacher training in preparing students for a changing world.\n\nShe asks families to help children develop perseverance, act on their principles and serve their community.",
      },
    ],
  },
  {
    id: "academics",
    label: "Academics",
    description: "Curriculum, stages, streams, co-curricular activities and houses.",
    fields: [
      {
        key: "curriculumIntro",
        label: "Curriculum introduction",
        type: "textarea",
        default:
          "English is the main language of instruction. Students also study Hindi and take Sanskrit as a third language in middle school. Teachers use practical activities and digital lessons to explain science and social studies.",
      },
      {
        key: "stages",
        label: "Stages of schooling",
        type: "list",
        fields: [
          { name: "title", label: "Stage" },
          { name: "classes", label: "Classes" },
          { name: "text", label: "Description", type: "textarea" },
        ],
        default: [
          { title: "Pre-Primary", classes: "Play Group, Nursery, UKG, Prep", text: "Play-way learning with toys, teaching aids, stories, rhymes and celebrations that build language, numbers and social skills." },
          { title: "Primary", classes: "Classes I – V", text: "Children explore science and social studies through smart lessons alongside languages, mathematics, computers, music, drawing and craft." },
          { title: "Middle", classes: "Classes VI – VIII", text: "Students add Sanskrit, explore history, civics and geography, and practise web design in computer classes." },
          { title: "Secondary & Senior Secondary", classes: "Classes IX – XII", text: "Students progress through secondary school and choose Science or Commerce for Classes XI and XII." },
        ],
      },
      {
        key: "streams",
        label: "Senior secondary streams",
        type: "textarea",
        placeholder: true,
        default: "Classes XI and XII offer Science and Commerce. Subject options include Mathematics, Economics, Informatics Practices (I.P.) and Biology. Ask the office which combinations are available for your stream.",
      },
      {
        key: "coCurricular",
        label: "Co-curricular activities",
        type: "list",
        fields: [{ name: "value", label: "Activity" }],
        default: ["Yoga & meditation", "Sports & games", "Art & craft", "Music & dance", "Science & art exhibitions", "Festival celebrations", "Wushu", "Educational trips & picnics"],
      },
      {
        key: "houses",
        label: "Houses",
        type: "list",
        fields: [
          { name: "name", label: "House name" },
          { name: "color", label: "Colour (e.g. red, blue)" },
        ],
        placeholder: true,
        default: [],
      },
    ],
  },
  {
    id: "admissions",
    label: "Admissions",
    description: "Admission process, age criteria, documents and fee information.",
    fields: [
      { key: "admissionsOpen", label: "Show 'Admissions Open' badges", type: "boolean", default: false },
      { key: "admissionSession", label: "Admission session", type: "text", default: "" },
      {
        key: "admissionIntro",
        label: "Introduction",
        type: "textarea",
        default: "Ask the school office about available places and registration dates. Registration does not guarantee a place. Selection considers the assessment, readiness for the class and available seats.",
      },
      {
        key: "admissionSteps",
        label: "Admission steps",
        type: "list",
        fields: [
          { name: "title", label: "Step" },
          { name: "text", label: "Details", type: "textarea" },
        ],
        default: [
          { title: "Enquire", text: "Fill the online enquiry form or visit the school office." },
          { title: "Register", text: "Return the form with a birth certificate copy and registration fee within seven days of issue or by the stated deadline." },
          { title: "Admission test", text: "From Class III, the school may assess English, Hindi, Mathematics and other subjects orally or in writing." },
          { title: "Selection", text: "Check the school notice board for selected names. The school shares result and fee deadlines at the test or interview." },
        ],
      },
      {
        key: "ageCriteria",
        label: "Age criteria",
        type: "list",
        fields: [
          { name: "grade", label: "Class" },
          { name: "age", label: "Minimum age (as on 1 April)" },
        ],
        placeholder: true,
        default: [
          { grade: "Play Group", age: "2½ years" },
          { grade: "Nursery", age: "3 years" },
          { grade: "UKG", age: "4 years" },
          { grade: "Prep", age: "5 years" },
          { grade: "Class I", age: "6 years" },
          { grade: "Class II onwards", age: "Based on previous class" },
        ],
      },
      {
        key: "documents",
        label: "Documents required",
        type: "list",
        fields: [{ name: "value", label: "Document" }],
        default: ["Registration form and birth certificate copy","Last report card and proof of promotion for students changing schools","Original transfer certificate for transfers, signed by the District Education Officer for interstate transfers","Medical certificate with immunisation record and relevant health information","Passport-size photograph","Address proof such as a ration card, voter ID or passport","Attested adoption certificate or custody documentation where applicable"],
      },
      {
        key: "feeSession",
        label: "Fee schedule academic year",
        type: "text",
        default: "",
      },
      {
        key: "feeStructure",
        label: "Fee structure",
        type: "list",
        help: "Add one row per charge. Include the currency in the amount and specify when it is payable.",
        fields: [
          { name: "grade", label: "Class or class range" },
          { name: "charge", label: "Fee type" },
          { name: "amount", label: "Amount (INR)" },
          { name: "frequency", label: "Payment frequency" },
        ],
        default: [],
      },
      {
        key: "feeInfo",
        label: "Fee information",
        type: "textarea",
        placeholder: true,
        default: "The registration fee cannot be refunded or transferred. Ask the office for the current fees. Pay in full by the stated deadline and submit all required documents to confirm admission.",
      },
    ],
  },
  {
    id: "disclosure",
    label: "Mandatory Disclosure",
    description: "The mandatory public disclosure table.",
    fields: [
      {
        key: "disclosureRows",
        label: "Disclosure rows",
        type: "list",
        fields: [
          { name: "label", label: "Item" },
          { name: "value", label: "Details" },
        ],
        placeholder: true,
        default: [
          { label: "Name of the school", value: "D.A.V. Senior Secondary School" },
          { label: "Affiliation number", value: "To be updated" },
          { label: "School code", value: "To be updated" },
          { label: "Complete address", value: "Plot No. 16, near PNB Bank, Agrasain Colony, Brahampuri Khurra, Jaipur, Rajasthan" },
          { label: "Principal name", value: "Dr. Harita Agarwal" },
          { label: "Contact", value: "0141-2411253 (main), 0141-2410269 (branch)" },
          { label: "Email", value: "davschool@gmail.com" },
        ],
      },
      { key: "disclosurePdf", label: "Disclosure PDF link (optional)", type: "text", default: "" },
    ],
  },
  {
    id: "assistant",
    label: "AI Assistant",
    description: "How the website's AI assistant greets visitors and extra facts it can use. The AI company, API key and model are chosen under AI & uploads setup.",
    fields: [
      { key: "assistantEnabled", label: "Show the AI assistant on the website", type: "boolean", default: true },
      { key: "assistantName", label: "Assistant name", type: "text", default: "DAV Sahayak" },
      { key: "assistantGreeting", label: "Greeting", type: "textarea", default: "Namaste! I'm DAV Sahayak, the school's virtual assistant. Ask me about admissions, classes, facilities, timings or how to reach us." },
      {
        key: "assistantSuggestions",
        label: "Suggested questions",
        type: "list",
        fields: [{ name: "value", label: "Question" }],
        default: ["How do I apply for admission?", "Which classes do you offer?", "What facilities are available?", "How can I contact the school?"],
      },
      {
        key: "assistantExtraKnowledge",
        label: "Extra facts for the assistant",
        type: "textarea",
        help: "Write anything else the assistant should know: fee notes, uniform shops, holiday lists, bus routes… Only the assistant reads this.",
        default: "",
      },
    ],
  },
];

export const ALL_FIELDS: SettingField[] = SETTING_GROUPS.flatMap((g) => g.fields);
