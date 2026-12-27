/**
 * Copy and structure for the Victory Always Academy experience.
 *
 * Nothing here claims a number, a date, an award or a result: the academy's
 * own record is not in this repository, so the writing stays about method and
 * mindset. Imagery is illustrative and labelled as such in the footer.
 */

export type Course = {
  id: string;
  index: string;
  title: string;
  disciplines: string;
  line: string;
  tone: string;
  image: string;
  alt: string;
};

export const courses: Course[] = [
  {
    id: "sciences",
    index: "01",
    title: "The Sciences",
    disciplines: "Physics · Chemistry · Biology",
    line: "Question everything. Then build the experiment that answers it.",
    tone: "#A61229",
    image: "/academy/science-lab.jpg",
    alt: "Students working at a laboratory bench in warm daylight",
  },
  {
    id: "letters",
    index: "02",
    title: "Language & Letters",
    disciplines: "Literature · Rhetoric · Composition",
    line: "Read widely. Write with nerve. Say exactly what you mean.",
    tone: "#191310",
    image: "/academy/library-hall.jpg",
    alt: "A collegiate reading room in late-afternoon light",
  },
  {
    id: "mathematics",
    index: "03",
    title: "Mathematics",
    disciplines: "Pure · Applied · Reasoning",
    line: "Precision as a habit of mind, not a subject on a timetable.",
    tone: "#E4591F",
    image: "/academy/notes-detail.jpg",
    alt: "Handwritten notes and a fountain pen on ivory paper",
  },
  {
    id: "arts",
    index: "04",
    title: "The Arts",
    disciplines: "Music · Theatre · Design",
    line: "Make something this term that did not exist last term.",
    tone: "#C9A35F",
    image: "/academy/ceremony-hall.jpg",
    alt: "A warm assembly hall with crimson seating before a ceremony",
  },
  {
    id: "leadership",
    index: "05",
    title: "Leadership",
    disciplines: "Service · Character · Judgement",
    line: "The win is the work. Character is why it lasts.",
    tone: "#6E0A17",
    image: "/academy/graduates.jpg",
    alt: "Graduates throwing mortarboards in front of a crimson banner",
  },
];

export type Milestone = {
  index: string;
  title: string;
  copy: string;
};

export const milestones: Milestone[] = [
  { index: "01", title: "Curiosity", copy: "Every victory starts as a question nobody asked yet." },
  { index: "02", title: "Foundation", copy: "Method before momentum. The floor you build on." },
  { index: "03", title: "Practice", copy: "Repetition earns fluency; fluency earns freedom." },
  { index: "04", title: "Character", copy: "How you win is the win. We rehearse it daily." },
  { index: "05", title: "Mastery", copy: "The mindset stops being effort. It becomes instinct." },
];

export type WallItem = {
  src: string;
  alt: string;
  title: string;
  label: string;
  /** grid placement hints, 12-column collage */
  col: string;
  row: string;
  depth: number;
  ratio: string;
};

export const wallItems: WallItem[] = [
  {
    src: "/academy/library-hall.jpg",
    alt: "The reading room in late light",
    title: "The reading room",
    label: "Study",
    col: "1 / span 5",
    row: "1 / span 6",
    depth: 120,
    ratio: "16 / 9",
  },
  {
    src: "/academy/portrait-student.jpg",
    alt: "A student holding books beside an arched window",
    title: "Ready",
    label: "Portrait",
    col: "7 / span 3",
    row: "1 / span 7",
    depth: 260,
    ratio: "4 / 5",
  },
  {
    src: "/academy/graduates.jpg",
    alt: "Mortarboards in the air at graduation",
    title: "Graduation morning",
    label: "Milestone",
    col: "10 / span 3",
    row: "2 / span 4",
    depth: 60,
    ratio: "16 / 9",
  },
  {
    src: "/academy/science-lab.jpg",
    alt: "Students at a laboratory bench",
    title: "Laboratory hours",
    label: "Inquiry",
    col: "6 / span 3",
    row: "8 / span 5",
    depth: 200,
    ratio: "4 / 5",
  },
  {
    src: "/academy/notes-detail.jpg",
    alt: "A fountain pen on dense handwritten notes",
    title: "Notes worth keeping",
    label: "Practice",
    col: "1 / span 3",
    row: "7 / span 4",
    depth: 340,
    ratio: "4 / 5",
  },
  {
    src: "/academy/ceremony-hall.jpg",
    alt: "The assembly hall set for prize giving",
    title: "Prize giving",
    label: "Ceremony",
    col: "9 / span 4",
    row: "6 / span 5",
    depth: 150,
    ratio: "16 / 9",
  },
  {
    src: "/academy/mentor-board.jpg",
    alt: "A mentor at a chalkboard seen over students' shoulders",
    title: "The mentor's board",
    label: "Mentorship",
    col: "4 / span 3",
    row: "4 / span 4",
    depth: 300,
    ratio: "4 / 5",
  },
  {
    src: "/academy/campus-arches.jpg",
    alt: "A colonnade with crimson banners",
    title: "The walk to class",
    label: "Campus",
    col: "8 / span 5",
    row: "4 / span 3",
    depth: 90,
    ratio: "16 / 9",
  },
];

export const chapters = [
  { id: "ac-intro", label: "The film" },
  { id: "ac-hero", label: "The mindset" },
  { id: "ac-manifesto", label: "Manifesto" },
  { id: "ac-journey", label: "The climb" },
  { id: "ac-courses", label: "Disciplines" },
  { id: "ac-potential", label: "Potential" },
  { id: "ac-wall", label: "The wall" },
  { id: "ac-finale", label: "Your victory" },
];

/** The fixed colour field the whole journey morphs through. */
export const palette = {
  ink: "#0B0507",
  ivory: "#F7F2E7",
  paper: "#FCF8F0",
  cream: "#F3E7D6",
  crimson: "#A61229",
  crimsonDeep: "#6E0A17",
  burgundy: "#3B0910",
  orange: "#E4591F",
  pink: "#F2DAD3",
  gold: "#C9A35F",
};
