/**
 * Content collections the admin can add, edit and delete.
 * The admin list and form pages are generated from this config.
 */
export type FieldType = "text" | "textarea" | "image" | "date" | "number" | "boolean" | "select";

export type ResourceField = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  help?: string;
};

export type Resource = {
  slug: string;
  model: "notice" | "event" | "galleryImage" | "faculty" | "facility" | "achievement" | "testimonial" | "faq";
  label: string;
  singular: string;
  description: string;
  titleField: string;
  subtitleField?: string;
  imageField?: string;
  orderBy: Record<string, "asc" | "desc">[];
  /** optional filter for the admin list */
  where?: Record<string, unknown>;
  fields: ResourceField[];
};

export const FACILITY_ICONS = [
  "Building2",
  "BookOpen",
  "Monitor",
  "Projector",
  "Camera",
  "Droplets",
  "Bus",
  "HeartPulse",
  "ShieldCheck",
  "Blocks",
  "Flower2",
  "Landmark",
  "Trophy",
  "Music",
  "Palette",
  "FlaskConical",
  "Wind",
];

export const RESOURCES: Resource[] = [
  {
    slug: "notices",
    model: "notice",
    label: "Notices",
    singular: "Notice",
    description: "Short announcements shown in the scrolling strip and on the News page.",
    titleField: "title",
    subtitleField: "date",
    orderBy: [{ pinned: "desc" }, { date: "desc" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "body", label: "Details", type: "textarea" },
      { name: "link", label: "Link (optional)", type: "text", help: "A page or PDF to open when the notice is clicked." },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "pinned", label: "Pin to top", type: "boolean" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    slug: "events",
    model: "event",
    label: "Events",
    singular: "Event",
    description: "Upcoming and past events on the home and News & Events pages.",
    titleField: "title",
    subtitleField: "date",
    imageField: "image",
    orderBy: [{ date: "desc" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "location", label: "Venue", type: "text" },
      { name: "image", label: "Image", type: "image" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    slug: "gallery",
    model: "galleryImage",
    label: "Gallery",
    singular: "Photo",
    description: "Photos on the Gallery page, grouped into albums.",
    titleField: "caption",
    subtitleField: "album",
    imageField: "url",
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
    fields: [
      { name: "url", label: "Image", type: "image", required: true },
      { name: "thumbUrl", label: "Small version (optional)", type: "image", help: "A smaller copy for faster loading. Leave empty to use the main image." },
      { name: "caption", label: "Caption", type: "text" },
      { name: "album", label: "Album", type: "text", help: "Photos with the same album name are grouped together." },
      { name: "sortOrder", label: "Order (lower shows first)", type: "number" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    slug: "faculty",
    model: "faculty",
    label: "Faculty",
    singular: "Staff member",
    description: "Principal, teachers and staff shown on the Faculty page.",
    titleField: "name",
    subtitleField: "designation",
    imageField: "photo",
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "designation", label: "Designation", type: "text", required: true },
      { name: "qualification", label: "Qualification", type: "text" },
      { name: "department", label: "Team section", type: "text", help: "Staff with the same section are shown together under that heading on the Our Team page, for example Management Team or Office Staff. Sections appear in the order of their first member." },
      { name: "photo", label: "Photo", type: "image" },
      { name: "sortOrder", label: "Order (lower shows first)", type: "number" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    slug: "facilities",
    model: "facility",
    label: "Facilities",
    singular: "Facility",
    description: "Infrastructure and amenities on the Facilities page.",
    titleField: "title",
    imageField: "image",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "icon", label: "Icon", type: "select", options: FACILITY_ICONS },
      { name: "image", label: "Image (optional)", type: "image" },
      { name: "sortOrder", label: "Order (lower shows first)", type: "number" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    slug: "achievements",
    model: "achievement",
    label: "Achievements",
    singular: "Achievement",
    description: "Results, awards and student achievements on the home page.",
    titleField: "title",
    subtitleField: "year",
    imageField: "image",
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "year", label: "Year", type: "text" },
      { name: "image", label: "Image", type: "image" },
      { name: "sortOrder", label: "Order (lower shows first)", type: "number" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    slug: "testimonials",
    model: "testimonial",
    label: "Testimonials",
    singular: "Testimonial",
    description: "Approved reviews shown on the home and Parent Feedback pages. New reviews from parents wait under Parent feedback until you approve them. Add only real quotes, with permission.",
    titleField: "name",
    subtitleField: "role",
    imageField: "photo",
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
    where: { status: "approved" },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role (Parent, Alumnus…)", type: "text" },
      { name: "quote", label: "Quote", type: "textarea", required: true },
      { name: "rating", label: "Star rating", type: "select", options: ["5", "4", "3", "2", "1"] },
      { name: "photo", label: "Photo", type: "image" },
      { name: "sortOrder", label: "Order (lower shows first)", type: "number" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    slug: "faqs",
    model: "faq",
    label: "FAQs",
    singular: "FAQ",
    description: "Questions and answers on the FAQ page. The AI assistant answers from these too.",
    titleField: "question",
    subtitleField: "category",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: [
      { name: "question", label: "Question", type: "text", required: true },
      { name: "answer", label: "Answer", type: "textarea", required: true },
      { name: "category", label: "Category", type: "text" },
      { name: "sortOrder", label: "Order (lower shows first)", type: "number" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
];

export function getResource(slug: string) {
  return RESOURCES.find((r) => r.slug === slug);
}
