export type CourseCode =
  | 'CE-201'
  | 'CE-301'
  | 'CE-320'
  | 'CE-340'
  | 'CE-360'
  | 'CE-380'
  | 'CE-410'
  | 'CERT-FREE';

export type TopicType =
  | 'Concept Question'
  | 'Problem Walkthrough'
  | 'Certification Guide'
  | 'Study Resource';

export type QuizId =
  | 'statics-mechanics'
  | 'structural-concrete'
  | 'geotechnical-soils'
  | 'hydraulics-hydrology'
  | 'transportation-cad';

export interface CourseInfo {
  code: CourseCode;
  name: string;
  shortName: string;
  termHint: string;
  summary: string;
  keyTopics: string[];
}

export interface FreeCertification {
  slug: string;
  title: string;
  provider: string;
  costType: '100% Free Certificate' | 'Free Student License' | 'Free Open-Source Track';
  difficulty: 'Easy Start' | 'Intermediate' | 'Exam Prep';
  hours: string;
  courseCode: CourseCode;
  summary: string;
  outcomes: string[];
  officialUrl: string;
  examTip: string;
}

export interface ConceptSheet {
  id: string;
  courseCode: CourseCode;
  title: string;
  summary: string;
  formulas: { label: string; expression: string; units: string }[];
  commonPitfall: string;
  imageUrl?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  formulaHint?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface CertificationQuiz {
  id: QuizId;
  title: string;
  courseCode: CourseCode;
  difficulty: 'Foundations' | 'Core Undergraduate' | 'Design Practice';
  estimatedMinutes: number;
  passingPercent: number;
  description: string;
  questions: QuizQuestion[];
}

export const COURSES: CourseInfo[] = [
  {
    code: 'CE-201',
    name: 'Statics & Mechanics of Materials',
    shortName: 'Statics & Mechanics',
    termHint: 'Year 1–2 Core',
    summary: 'Equilibrium of rigid bodies, truss forces, axial/torsional/bending stress, and Mohr’s circle.',
    keyTopics: ['Free-Body Diagrams', 'Shear & Moment Diagrams', 'Mohr’s Circle', 'Beam Deflection'],
  },
  {
    code: 'CE-301',
    name: 'Structural Analysis',
    shortName: 'Structural Analysis',
    termHint: 'Year 2–3 Core',
    summary: 'Determinacy, influence lines, virtual work, slope-deflection, and moment distribution.',
    keyTopics: ['Indeterminate Frames', 'Influence Lines', 'Castigliano’s Theorem', 'Stiffness Matrix'],
  },
  {
    code: 'CE-320',
    name: 'Fluid Mechanics & Hydraulics',
    shortName: 'Fluids & Hydraulics',
    termHint: 'Year 2–3 Core',
    summary: 'Hydrostatic pressure, Bernoulli energy grade lines, pipe friction, and open-channel flow.',
    keyTopics: ['Bernoulli & Energy', 'Darcy-Weisbach', 'Manning’s Equation', 'Hydraulic Jump'],
  },
  {
    code: 'CE-340',
    name: 'Geotechnical Engineering',
    shortName: 'Geotechnics & Soils',
    termHint: 'Year 3 Core',
    summary: 'USCS soil classification, effective stress, consolidation settlement, and retaining walls.',
    keyTopics: ['Phase Diagrams', 'Effective Stress', 'Consolidation', 'Rankine Earth Pressure'],
  },
  {
    code: 'CE-360',
    name: 'Reinforced Concrete & Steel Design',
    shortName: 'Concrete & Steel',
    termHint: 'Year 3–4 Design',
    summary: 'ACI 318 flexural and shear capacity, Whitney stress block, and AISC LRFD steel members.',
    keyTopics: ['ACI 318 Flexure', 'Stirrup Shear Design', 'Interaction Diagrams', 'AISC Columns'],
  },
  {
    code: 'CE-380',
    name: 'Transportation & Highway Engineering',
    shortName: 'Transportation',
    termHint: 'Year 3–4 Design',
    summary: 'Geometric alignment, stopping sight distance, traffic flow theory, and flexible pavements.',
    keyTopics: ['Sight Distance', 'Vertical Curves', 'Level of Service', 'ESAL Pavement Design'],
  },
  {
    code: 'CE-410',
    name: 'Environmental & Water Resources',
    shortName: 'Water Resources',
    termHint: 'Year 3–4 Core',
    summary: 'Stormwater runoff, IDF curves, dissolved oxygen modeling, and municipal water treatment.',
    keyTopics: ['Rational Method', 'Unit Hydrographs', 'BOD/DO Streeter-Phelps', 'Sedimentation'],
  },
  {
    code: 'CERT-FREE',
    name: 'Free Technical Certifications & Career',
    shortName: 'Free Certifications',
    termHint: 'Portfolio & Resume',
    summary: 'Discussion on free online credentials, CAD software badges, FEMA/OSHA safety, and FE prep.',
    keyTopics: ['AutoCAD & Civil 3D', 'FEMA ICS Free Certs', 'HEC-RAS Hydraulics', 'NCEES FE Civil'],
  },
];

export const FREE_CERTIFICATIONS: FreeCertification[] = [
  {
    slug: 'fema-is-100-civil',
    title: 'FEMA IS-100.C: Introduction to Incident Command System',
    provider: 'FEMA Emergency Management Institute',
    costType: '100% Free Certificate',
    difficulty: 'Easy Start',
    hours: '2 hours',
    courseCode: 'CERT-FREE',
    summary:
      'Government-issued certificate recognized across US public works, DOT agencies, and municipal disaster response teams. Self-paced reading with an immediate online exam.',
    outcomes: [
      'Official FEMA completion certificate with verifiable credit',
      'Core coordination terminology used on public infrastructure projects',
      'Pairs directly with free IS-200 and IS-700 modules',
    ],
    officialUrl: 'https://training.fema.gov/is/courseoverview.aspx?code=IS-100.c',
    examTip: 'Download the course manual PDF first; passing requires 75% on the 25-question final.',
  },
  {
    slug: 'autodesk-education-civil3d',
    title: 'Autodesk Education Access & Civil 3D / AutoCAD Essentials',
    provider: 'Autodesk Design Academy',
    costType: 'Free Student License',
    difficulty: 'Easy Start',
    hours: '6–10 hours',
    courseCode: 'CE-380',
    summary:
      'University students receive a free 1-year renewable license for AutoCAD and Civil 3D plus guided alignment, corridor, and grading project tracks.',
    outcomes: [
      'Hands-on roadway horizontal/vertical alignment modeling',
      'Layer standards, grading surfaces, and cut-fill volume tables',
      'Prepares directly for Autodesk Certified User / Associate exams',
    ],
    officialUrl: 'https://www.autodesk.com/education/edu-software/overview',
    examTip: 'Verify your .edu email once per year and build one complete cul-de-sac grading file for your portfolio.',
  },
  {
    slug: 'esri-spatial-mooc',
    title: 'Esri Cartography & Spatial Data Science MOOCs',
    provider: 'Esri Training Academy',
    costType: '100% Free Certificate',
    difficulty: 'Easy Start',
    hours: '8 hours (4 weeks)',
    courseCode: 'CE-410',
    summary:
      'Free instructor-supported MOOCs providing temporary ArcGIS Pro licenses and a verifiable certificate of completion widely valued in hydrology and transportation.',
    outcomes: [
      'Watershed delineation and Digital Elevation Model (DEM) terrain analysis',
      'Parcel, utility network, and transit accessibility mapping',
      'Official Esri certificate downloadable upon completing weekly exercises',
    ],
    officialUrl: 'https://www.esri.com/training/mooc/',
    examTip: 'Complete the watershed and slope analysis lab first—it overlaps directly with CE 410 hydrology.',
  },
  {
    slug: 'hec-ras-usace-hydraulics',
    title: 'HEC-RAS 1D/2D Open-Channel & Floodplain Modeling Track',
    provider: 'U.S. Army Corps of Engineers (HEC)',
    costType: 'Free Open-Source Track',
    difficulty: 'Intermediate',
    hours: '10–14 hours',
    courseCode: 'CE-320',
    summary:
      'Industry-standard hydraulic modeling software completely free to download with official example datasets, user manuals, and bridge scour tutorials.',
    outcomes: [
      'Steady and unsteady 1D/2D water surface profile modeling',
      'Bridge and culvert energy loss calibration with Manning’s n',
      'Portfolio-ready floodplain inundation maps',
    ],
    officialUrl: 'https://www.hec.usace.army.mil/software/hec-ras/',
    examTip: 'Start with the "Steady Flow Bridge" example project and compare HEC-RAS energy grade lines against hand calculations.',
  },
  {
    slug: 'epa-swmm-stormwater',
    title: 'EPA SWMM Stormwater & Low-Impact Development Modeling',
    provider: 'U.S. Environmental Protection Agency',
    costType: 'Free Open-Source Track',
    difficulty: 'Intermediate',
    hours: '6–8 hours',
    courseCode: 'CE-410',
    summary:
      'Free urban hydrology and hydraulic water quality simulation package used by civil site-development and municipal drainage firms worldwide.',
    outcomes: [
      'Subcatchment runoff hydrographs and detention pond sizing',
      'Green infrastructure (bioretention, permeable pavement) modeling',
      'Storm sewer surcharge and HGL profile diagnostics',
    ],
    officialUrl: 'https://www.epa.gov/water-research/storm-water-management-model-swmm',
    examTip: 'Practice matching Rational Method peak flows with a single-subcatchment SWMM runoff simulation.',
  },
  {
    slug: 'bentley-academic-staad',
    title: 'Bentley Education Portal: STAAD.Pro & OpenRoads Accreditation',
    provider: 'Bentley Institute',
    costType: 'Free Student License',
    difficulty: 'Intermediate',
    hours: '8–12 hours',
    courseCode: 'CE-301',
    summary:
      'Students get free software access and micro-credential badges through Bentley Education for structural frame analysis and highway design.',
    outcomes: [
      '3D steel and concrete frame load combinations per ASCE 7',
      'Shear, moment, and nodal displacement verification',
      'Shareable Bentley Institute completion badges',
    ],
    officialUrl: 'https://education.bentley.com/',
    examTip: 'Always verify STAAD.Pro reactions against hand-solved moment distribution on a 2-span beam before running full 3D frames.',
  },
  {
    slug: 'niosh-safety-construction',
    title: 'OSHA / NIOSH Construction Hazard & Excavation Safety Foundations',
    provider: 'OSHA Outreach & CPWR Open Resources',
    costType: 'Free Open-Source Track',
    difficulty: 'Easy Start',
    hours: '4–5 hours',
    courseCode: 'CE-340',
    summary:
      'Free field safety study guides covering trenching/shoring soil types (Type A/B/C), fall protection, and confined spaces for site internships.',
    outcomes: [
      'Understand OSHA Subpart P excavation sloping and shoring tables',
      'Read construction site safety plans and JHA forms with confidence',
      'Strong talking point for summer field engineering interviews',
    ],
    officialUrl: 'https://www.osha.gov/trenching-excavation',
    examTip: 'Memorize the 1.5H:1V max slope for Type C granular/submerged soil—it shows up in both internships and FE exams.',
  },
  {
    slug: 'ncees-fe-civil-blueprint',
    title: 'NCEES FE Civil Reference Handbook Mastery & Practice Track',
    provider: 'NCEES & University OpenCourseWare',
    costType: 'Free Open-Source Track',
    difficulty: 'Exam Prep',
    hours: '25+ hours',
    courseCode: 'CE-201',
    summary:
      'Download the official NCEES FE Reference Handbook for free upon creating an NCEES account—the single best formula companion across all 4 years of civil engineering.',
    outcomes: [
      'Master rapid lookup across Statics, Geotech, Fluids, Structures, and Econ',
      'Fluency with SI & US Customary unit conversions under exam time',
      'Direct preparation for the Engineer-in-Training (EIT) credential',
    ],
    officialUrl: 'https://ncees.org/exams/fe-exam/',
    examTip: 'Use Ctrl+F keywords from the official FE Handbook while doing CE 201–410 homework so search terms become muscle memory.',
  },
];

export const CONCEPT_SHEETS: ConceptSheet[] = [
  {
    id: 'beam-shear-moment',
    courseCode: 'CE-201',
    title: 'Beam Shear & Bending Moment Sign Conventions',
    summary:
      'Positive internal shear V rotates a cut beam segment clockwise (up on left face, down on right face). Positive bending moment M puts the bottom fibers in tension ("smiling" curvature).',
    formulas: [
      { label: 'Load–Shear Relation', expression: 'dV / dx = -w(x)', units: 'kN/m' },
      { label: 'Shear–Moment Relation', expression: 'dM / dx = V(x)', units: 'kN' },
      { label: 'Flexural Stress', expression: 'sigma = -M · y / I', units: 'MPa' },
      { label: 'Transverse Shear', expression: 'tau = (V · Q) / (I · t)', units: 'MPa' },
    ],
    commonPitfall:
      'Forgetting that a concentrated external moment causes a vertical jump in the Bending Moment Diagram (clockwise applied moment jumps M upward when moving left-to-right).',
    imageUrl: '/src/assets/images/diagram_beam_mechanics_1797014409711.jpg',
  },
  {
    id: 'soil-effective-stress',
    courseCode: 'CE-340',
    title: 'Terzaghi Effective Stress & Rankine Earth Pressure',
    summary:
      'Total vertical stress is carried jointly by the soil skeleton (effective stress) and pore water pressure. Only effective stress governs soil shear strength and consolidation settlement.',
    formulas: [
      { label: 'Effective Stress', expression: "sigma' = sigma - u", units: 'kPa' },
      { label: 'Active Earth Coeff.', expression: "Ka = tan^2(45° - phi'/2)", units: 'unitless' },
      { label: 'Passive Earth Coeff.', expression: "Kp = tan^2(45° + phi'/2)", units: 'unitless' },
      { label: 'Mohr-Coulomb Strength', expression: "tau_f = c' + sigma' · tan(phi')", units: 'kPa' },
    ],
    commonPitfall:
      'Multiplying pore water pressure u by Ka when computing lateral pressure behind a retaining wall—hydrostatic water pressure acts equally in all directions (K = 1.0)!',
    imageUrl: '/src/assets/images/diagram_soil_strata_1797014409688.jpg',
  },
  {
    id: 'open-channel-hydraulics',
    courseCode: 'CE-320',
    title: 'Open-Channel Specific Energy & Manning’s Equation',
    summary:
      'Uniform open-channel flow balances gravity down the channel slope against boundary friction. The Froude number classifies subcritical (Fr < 1) vs supercritical (Fr > 1) regimes.',
    formulas: [
      { label: 'Manning Velocity (SI)', expression: 'V = (1 / n) · Rh^(2/3) · S^(1/2)', units: 'm/s' },
      { label: 'Hydraulic Radius', expression: 'Rh = A / P', units: 'm' },
      { label: 'Froude Number', expression: 'Fr = V / sqrt(g · Dh)', units: 'unitless' },
      { label: 'Specific Energy', expression: 'E = y + V^2 / (2g)', units: 'm' },
    ],
    commonPitfall:
      'Using 1.0 instead of 1.486 in Manning’s equation when inputs are in feet and cfs (US Customary units).',
  },
  {
    id: 'aci-flexure-design',
    courseCode: 'CE-360',
    title: 'ACI 318 Reinforced Concrete Flexural Capacity',
    summary:
      'Concrete in tension is neglected at ultimate strength; the compression zone is idealized by the Whitney rectangular stress block of depth a = beta1 · c at 0.85 f’c.',
    formulas: [
      { label: 'Stress Block Depth', expression: "a = (As · fy) / (0.85 · f'c · b)", units: 'mm' },
      { label: 'Nominal Moment', expression: 'Mn = As · fy · (d - a / 2)', units: 'N·mm' },
      { label: 'Design Moment', expression: 'phi · Mn >= Mu  (phi = 0.90 if eps_t >= 0.005)', units: 'kN·m' },
      { label: 'Minimum Steel', expression: "As,min = max(0.25*sqrt(f'c)/fy, 1.4/fy) · bw · d", units: 'mm^2' },
    ],
    commonPitfall:
      'Assuming phi = 0.90 without checking net tensile strain eps_t in the extreme tension steel—if eps_t < 0.005, the section is in the transition zone and phi drops.',
  },
];

export const CERTIFICATION_QUIZZES: CertificationQuiz[] = [
  {
    id: 'statics-mechanics',
    title: 'Statics & Mechanics of Materials Foundations',
    courseCode: 'CE-201',
    difficulty: 'Foundations',
    estimatedMinutes: 12,
    passingPercent: 80,
    description:
      'Evaluates free-body equilibrium, zero-force truss members, shear/moment diagrams, bending & torsional stresses, and Mohr’s circle principal stresses.',
    questions: [
      {
        id: 'sm-1',
        prompt:
          'A simply supported beam of span L = 8.0 m carries a uniformly distributed load w = 6.0 kN/m over its entire length. What is the maximum bending moment at midspan?',
        formulaHint: 'M_max = wL^2 / 8',
        options: ['24.0 kN·m', '48.0 kN·m', '96.0 kN·m', '38.4 kN·m'],
        correctIndex: 1,
        explanation:
          'For a simply supported beam with full UDL, M_max = wL^2 / 8 = (6.0 × 8.0^2) / 8 = 48.0 kN·m.',
      },
      {
        id: 'sm-2',
        prompt:
          'At a truss joint where only two non-collinear members meet and no external load or support reaction is applied, what are the axial forces in those two members?',
        options: [
          'Equal in magnitude and opposite in sign',
          'Both are zero-force members',
          'Dependent on Young’s modulus E',
          'Indeterminate without joint displacement',
        ],
        correctIndex: 1,
        explanation:
          'Applying Sum(Fx) = 0 and Sum(Fy) = 0 to two non-collinear unloaded members forces both member forces to equal zero.',
      },
      {
        id: 'sm-3',
        prompt:
          'In an internal beam cut, the slope of the Bending Moment Diagram dM/dx at any cross-section without a concentrated moment equals:',
        options: [
          'The negative distributed load -w(x)',
          'The internal shear force V(x)',
          'The flexural rigidity EI',
          'The axial force N(x)',
        ],
        correctIndex: 1,
        explanation:
          'By differential equilibrium of a beam element, dM/dx = V(x) and dV/dx = -w(x).',
      },
      {
        id: 'sm-4',
        prompt:
          'A rectangular timber beam has width b = 100 mm and depth h = 300 mm. What is its second moment of area I_x about the horizontal centroidal axis?',
        formulaHint: 'I_x = b·h^3 / 12',
        options: ['2.25 × 10^8 mm^4', '7.50 × 10^7 mm^4', '9.00 × 10^8 mm^4', '2.50 × 10^7 mm^4'],
        correctIndex: 0,
        explanation:
          'I_x = (100 × 300^3) / 12 = (100 × 27,000,000) / 12 = 225,000,000 mm^4 = 2.25 × 10^8 mm^4.',
      },
      {
        id: 'sm-5',
        prompt:
          'Where does the maximum transverse shear stress tau = VQ/(It) occur in a solid rectangular cross-section subjected to vertical shear?',
        options: [
          'At the top and bottom extreme fibers',
          'At the quarter-depth points',
          'At the neutral axis (centroid)',
          'Uniformly across the entire depth',
        ],
        correctIndex: 2,
        explanation:
          'For a rectangle, shear stress varies parabolically from zero at top/bottom fibers to tau_max = 1.5 · V/A at the neutral axis.',
      },
      {
        id: 'sm-6',
        prompt:
          'A stress element experiences sigma_x = 80 MPa, sigma_y = 20 MPa, and tau_xy = 40 MPa. What is the maximum in-plane shear stress tau_max?',
        formulaHint: 'R = sqrt(((sigma_x - sigma_y)/2)^2 + tau_xy^2)',
        options: ['30 MPa', '40 MPa', '50 MPa', '70 MPa'],
        correctIndex: 2,
        explanation:
          'Mohr’s circle radius R = tau_max = sqrt(((80 - 20)/2)^2 + 40^2) = sqrt(30^2 + 40^2) = 50 MPa.',
      },
      {
        id: 'sm-7',
        prompt:
          'A steel rod (E = 200 GPa) of length L = 2.0 m and cross-sectional area A = 500 mm^2 carries an axial tension of P = 50 kN. What is its axial elongation?',
        formulaHint: 'delta = P·L / (A·E)',
        options: ['0.50 mm', '1.00 mm', '2.00 mm', '0.25 mm'],
        correctIndex: 1,
        explanation:
          'delta = (50,000 N × 2,000 mm) / (500 mm^2 × 200,000 N/mm^2) = 100,000,000 / 100,000,000 = 1.00 mm.',
      },
      {
        id: 'sm-8',
        prompt:
          'How does Euler critical buckling load P_cr change if the effective length KL of a slender pin-ended column is doubled?',
        formulaHint: 'P_cr = pi^2 · E · I / (K·L)^2',
        options: [
          'Decreases to 1/2 of original',
          'Decreases to 1/4 of original',
          'Doubles',
          'Remains unchanged',
        ],
        correctIndex: 1,
        explanation:
          'Because P_cr is inversely proportional to (KL)^2, doubling KL reduces the critical buckling load by a factor of 2^2 = 4.',
      },
      {
        id: 'sm-9',
        prompt:
          'In pure torsion of a circular solid shaft of radius c, the shear stress varies with radial distance r from the center as:',
        options: [
          'Constant across the radius',
          'Inversely proportional to r',
          'Linearly proportional to r, peaking at r = c',
          'Parabolically peaking at r = 0',
        ],
        correctIndex: 2,
        explanation:
          'According to tau = T·r / J, torsional shear stress is zero at the centroidal axis and increases linearly to T·c / J at the outer surface.',
      },
      {
        id: 'sm-10',
        prompt:
          'What is the vertical reaction at support A of a 10 m simply supported beam with a single 30 kN downward point load located 2.0 m from support A?',
        options: ['6 kN', '15 kN', '24 kN', '20 kN'],
        correctIndex: 2,
        explanation:
          'Taking moments about B: R_A × 10 = 30 × (10 - 2) = 240, so R_A = 24 kN (and R_B = 6 kN).',
      },
    ],
  },
  {
    id: 'structural-concrete',
    title: 'Structural Analysis & Reinforced Concrete Basics',
    courseCode: 'CE-360',
    difficulty: 'Core Undergraduate',
    estimatedMinutes: 14,
    passingPercent: 80,
    description:
      'Covers static indeterminacy, influence lines, ACI 318 rectangular stress block flexure, minimum reinforcement, and shear stirrup design.',
    questions: [
      {
        id: 'sc-1',
        prompt:
          'A planar beam has a fixed support at the left end, an internal hinge at midspan, and a roller support at the right end. What is its degree of static indeterminacy?',
        options: [
          'Unstable',
          'Statically determinate (0)',
          '1 degree indeterminate',
          '2 degrees indeterminate',
        ],
        correctIndex: 1,
        explanation:
          'Total unknown reactions = 3 (fixed) + 1 (roller) = 4. Available equations = 3 equilibrium + 1 hinge condition = 4. Therefore, 4 - 4 = 0 (statically determinate).',
      },
      {
        id: 'sc-2',
        prompt:
          'In ACI 318 flexural design, what is the standard strength reduction factor phi for a tension-controlled section (net tensile strain eps_t >= 0.005)?',
        options: ['0.65', '0.75', '0.85', '0.90'],
        correctIndex: 3,
        explanation:
          'ACI 318 assigns phi = 0.90 for tension-controlled ductile sections where net tensile strain in extreme steel reaches at least 0.005.',
      },
      {
        id: 'sc-3',
        prompt:
          'For concrete with specified compressive strength f’c = 28 MPa (4000 psi), what is the ACI 318 Whitney stress block factor beta_1?',
        options: ['0.65', '0.75', '0.85', '0.90'],
        correctIndex: 2,
        explanation:
          'beta_1 = 0.85 for f’c <= 28 MPa (4000 psi), and decreases by 0.05 for each 7 MPa (1000 psi) above 28 MPa down to a minimum of 0.65.',
      },
      {
        id: 'sc-4',
        prompt:
          'In a singly reinforced concrete beam (b = 300 mm, d = 500 mm, f’c = 28 MPa, fy = 420 MPa, As = 1500 mm^2), what is the Whitney compression block depth a?',
        formulaHint: "a = (As · fy) / (0.85 · f'c · b)",
        options: ['88.2 mm', '112.4 mm', '64.5 mm', '140.0 mm'],
        correctIndex: 0,
        explanation:
          'a = (1500 × 420) / (0.85 × 28 × 300) = 630,000 / 7,140 = 88.24 mm.',
      },
      {
        id: 'sc-5',
        prompt:
          'Why does ACI 318 require minimum flexural reinforcement As,min in reinforced concrete beams?',
        options: [
          'To prevent excessive creep deflection only',
          'To ensure nominal cracking moment is exceeded so sudden brittle failure does not occur at first crack',
          'To reduce concrete shrinkage by 50%',
          'To eliminate the need for shear stirrups',
        ],
        correctIndex: 1,
        explanation:
          'Without As,min, a lightly reinforced beam could snap immediately upon concrete tension cracking because Mn < Mcr.',
      },
      {
        id: 'sc-6',
        prompt:
          'In Müller-Breslau’s principle for constructing influence lines of a statically determinate beam, how is the influence line for vertical reaction R_A obtained?',
        options: [
          'Apply a unit downward force at midspan',
          'Remove support A and apply a unit upward displacement at A',
          'Cut the beam at midspan and apply unit rotation',
          'Double the flexural stiffness EI',
        ],
        correctIndex: 1,
        explanation:
          'Müller-Breslau’s principle states that removing the restraint corresponding to a reaction and imposing a unit virtual displacement produces the scaled influence line.',
      },
      {
        id: 'sc-7',
        prompt:
          'In the Moment Distribution Method (Hardy Cross), what is the Carry-Over Factor (COF) from joint A to a fixed far end B on a prismatic beam?',
        options: ['0.25', '0.50', '0.75', '1.00'],
        correctIndex: 1,
        explanation:
          'Applying a moment M at a pinned end of a prismatic member induces M/2 at the fixed far end, giving COF = +0.50.',
      },
      {
        id: 'sc-8',
        prompt:
          'Under ACI 318 shear design, what is the maximum spacing limit for vertical stirrups when Vs <= 0.33 · sqrt(f’c) · bw · d (SI)?',
        options: ['d / 4', 'min(d / 2, 600 mm)', 'd', '1.5 · d'],
        correctIndex: 1,
        explanation:
          'When required shear steel is below the high-shear threshold, stirrup spacing cannot exceed d/2 or 600 mm (24 in) so every potential 45-degree diagonal crack crosses at least one stirrup.',
      },
      {
        id: 'sc-9',
        prompt:
          'In ASCE 7 LRFD load combinations, which Dead + Live combination typically governs gravity-loaded building beams?',
        options: ['1.0D + 1.0L', '1.2D + 1.6L', '1.4D + 0.5L', '0.9D + 1.0L'],
        correctIndex: 1,
        explanation:
          'ASCE 7 primary gravity combination is 1.2D + 1.6L (+ 0.5Lr/S/R), reflecting higher statistical uncertainty in live loads than dead loads.',
      },
      {
        id: 'sc-10',
        prompt:
          'In AISC steel tension member design, shear lag factor U accounts for:',
        options: [
          'Local flange buckling under compression',
          'Non-uniform stress distribution when not all cross-sectional elements are directly connected',
          'Residual rolling thermal stresses',
          'Lateral-torsional buckling of I-shapes',
        ],
        correctIndex: 1,
        explanation:
          'When only one leg of an angle or flanges of a W-shape are bolted/welded, effective net area Ae = U · An captures stress concentration near the connection.',
      },
    ],
  },
  {
    id: 'geotechnical-soils',
    title: 'Geotechnical & Soil Mechanics Essentials',
    courseCode: 'CE-340',
    difficulty: 'Core Undergraduate',
    estimatedMinutes: 12,
    passingPercent: 80,
    description:
      'Tests soil phase relationships, USCS classification, Darcy permeability, effective stress, consolidation settlement, and Rankine lateral earth pressure.',
    questions: [
      {
        id: 'gs-1',
        prompt:
          'A saturated soil sample has void ratio e = 0.75 and specific gravity of solids Gs = 2.70. What is its porosity n?',
        formulaHint: 'n = e / (1 + e)',
        options: ['0.35', '0.43', '0.57', '0.75'],
        correctIndex: 1,
        explanation: 'Porosity n = e / (1 + e) = 0.75 / 1.75 = 0.4286 ≈ 0.43.',
      },
      {
        id: 'gs-2',
        prompt:
          'A clay has Liquid Limit LL = 58% and Plastic Limit PL = 26%. What is its Plasticity Index PI?',
        formulaHint: 'PI = LL - PL',
        options: ['84%', '32%', '2.23%', '16%'],
        correctIndex: 1,
        explanation: 'Plasticity Index PI = LL - PL = 58 - 26 = 32%.',
      },
      {
        id: 'gs-3',
        prompt:
          'At a depth of 6.0 m in uniform saturated sand (gamma_sat = 20 kN/m^3) with the groundwater table at 2.0 m below ground (gamma_dry = 17 kN/m^3 above GWT), what is the vertical effective stress at 6.0 m? (Use gamma_w = 9.81 kN/m^3)',
        options: ['74.8 kPa', '114.0 kPa', '39.2 kPa', '80.8 kPa'],
        correctIndex: 0,
        explanation:
          "Total stress sigma = 2(17) + 4(20) = 114 kPa. Pore pressure u = 4(9.81) = 39.24 kPa. Effective stress sigma' = 114 - 39.24 = 74.76 kPa.",
      },
      {
        id: 'gs-4',
        prompt:
          'According to Terzaghi’s 1D consolidation theory, if a doubly-drained clay layer of thickness H = 4.0 m is replaced by a single-drained clay layer of the same 4.0 m thickness, how does time to reach 90% consolidation change?',
        formulaHint: 't = Tv · H_dr^2 / cv',
        options: [
          'It stays the same',
          'It doubles',
          'It becomes 4 times longer',
          'It is cut in half',
        ],
        correctIndex: 2,
        explanation:
          'For double drainage, H_dr = H/2 = 2 m. For single drainage, H_dr = H = 4 m. Since t scales with H_dr^2, doubling H_dr increases consolidation time by 4×.',
      },
      {
        id: 'gs-5',
        prompt:
          'In the Unified Soil Classification System (USCS), a soil with 65% passing the No. 200 sieve, LL = 62, and PI = 34 (plotting above the A-line) is classified as:',
        options: ['CL (Lean Clay)', 'CH (Fat Clay)', 'ML (Silt)', 'SC (Clayey Sand)'],
        correctIndex: 1,
        explanation:
          'More than 50% passing No. 200 means fine-grained; LL >= 50 and plotting above the A-line (0.73(62-20)=30.66 < 34) gives CH (Fat Clay).',
      },
      {
        id: 'gs-6',
        prompt:
          'Which compaction test delivers higher compactive energy per unit volume to achieve a higher maximum dry unit weight at lower optimum moisture content?',
        options: [
          'Standard Proctor (ASTM D698)',
          'Modified Proctor (ASTM D1557)',
          'Atterberg Casagrande Cup',
          'Vane Shear Test',
        ],
        correctIndex: 1,
        explanation:
          'Modified Proctor uses a heavier 10-lb hammer dropped from 18 inches in 5 layers (~4.5× the energy of Standard Proctor).',
      },
      {
        id: 'gs-7',
        prompt:
          'For a dry cohesionless sand backfill with internal friction angle phi’ = 30 degrees behind a smooth vertical retaining wall, what is the Rankine active earth pressure coefficient Ka?',
        formulaHint: "Ka = (1 - sin(phi')) / (1 + sin(phi'))",
        options: ['0.333', '0.500', '3.000', '0.250'],
        correctIndex: 0,
        explanation: 'With sin(30°) = 0.5, Ka = (1 - 0.5) / (1 + 0.5) = 0.5 / 1.5 = 0.333.',
      },
      {
        id: 'gs-8',
        prompt:
          'In a steady-state seepage flow net beneath a concrete dam, if there are Nf = 4 flow channels and Nd = 12 equipotential drops with head loss delta_H = 9.0 m and k = 2×10^-5 m/s, what is the seepage per unit width q?',
        formulaHint: 'q = k · delta_H · (Nf / Nd)',
        options: ['6.0 × 10^-5 m^3/s/m', '5.4 × 10^-4 m^3/s/m', '1.8 × 10^-4 m^3/s/m', '2.0 × 10^-5 m^3/s/m'],
        correctIndex: 0,
        explanation: 'q = (2×10^-5) × 9.0 × (4 / 12) = 1.8×10^-4 × (1/3) = 6.0 × 10^-5 m^3/s per meter width.',
      },
      {
        id: 'gs-9',
        prompt:
          'When computing vertical stress increase delta_sigma at depth z directly below the center of a uniformly loaded circular footing using Boussinesq theory, increasing depth z causes delta_sigma to:',
        options: [
          'Increase linearly with depth',
          'Attenuate rapidly as load spreads over a wider area',
          'Remain equal to the surface contact pressure',
          'Depend solely on soil void ratio',
        ],
        correctIndex: 1,
        explanation:
          'Boussinesq stress bulbs dissipate with depth—at z = 2B beneath a square footing, vertical stress increase drops to roughly 10% of surface pressure.',
      },
      {
        id: 'gs-10',
        prompt:
          'A normally consolidated clay has an Overconsolidation Ratio (OCR) equal to:',
        options: ['OCR < 0.5', 'OCR = 1.0', 'OCR > 4.0', 'OCR = 0'],
        correctIndex: 1,
        explanation:
          'By definition, OCR = sigma’_c / sigma’_0. When current effective overburden equals the maximum past preconsolidation pressure, OCR = 1.0.',
      },
    ],
  },
  {
    id: 'hydraulics-hydrology',
    title: 'Hydraulics, Hydrology & Open-Channel Flow',
    courseCode: 'CE-320',
    difficulty: 'Core Undergraduate',
    estimatedMinutes: 12,
    passingPercent: 80,
    description:
      'Assesses hydrostatic forces, pipe head loss, Manning’s equation, Froude number regimes, Rational Method runoff, and storm hydrographs.',
    questions: [
      {
        id: 'hh-1',
        prompt:
          'A rectangular open channel is 4.0 m wide and carries water at depth y = 1.5 m. What is its hydraulic radius Rh?',
        formulaHint: 'Rh = Area / Wetted Perimeter',
        options: ['0.60 m', '0.86 m', '1.50 m', '1.00 m'],
        correctIndex: 1,
        explanation: 'Area A = 4.0 × 1.5 = 6.0 m^2. Wetted perimeter P = 4.0 + 2(1.5) = 7.0 m. Rh = 6.0 / 7.0 = 0.857 m ≈ 0.86 m.',
      },
      {
        id: 'hh-2',
        prompt:
          'If the Froude number in a rectangular channel is Fr = 1.65, the flow regime is classified as:',
        options: [
          'Subcritical (tranquil)',
          'Critical',
          'Supercritical (rapid)',
          'Laminar',
        ],
        correctIndex: 2,
        explanation:
          'Fr < 1 is subcritical, Fr = 1 is critical, and Fr > 1 indicates supercritical flow where inertial forces dominate gravity waves.',
      },
      {
        id: 'hh-3',
        prompt:
          'In the Rational Method Q = C · i · A (or 0.278 · C · i · A in SI when i is mm/h and A is km^2), a 10-acre parking lot with C = 0.90 experiences a rainfall intensity i = 4.0 in/hr. What is the peak runoff Q in cfs?',
        formulaHint: '1 acre · in/hr ≈ 1.008 cfs',
        options: ['36.0 cfs', '4.0 cfs', '9.0 cfs', '72.0 cfs'],
        correctIndex: 0,
        explanation: 'Q = C · i · A = 0.90 × 4.0 × 10 = 36.0 cfs (using standard Rational Method conversion 1 acre·in/hr ≈ 1 cfs).',
      },
      {
        id: 'hh-4',
        prompt:
          'In the Darcy-Weisbach equation h_f = f · (L/D) · (V^2 / 2g), if flow velocity V doubles while friction factor f stays constant, major pipe head loss h_f changes by a factor of:',
        options: ['2', '4', '8', '0.5'],
        correctIndex: 1,
        explanation: 'Head loss is proportional to V^2, so doubling velocity quadruples major friction loss.',
      },
      {
        id: 'hh-5',
        prompt:
          'At what depth does critical flow occur in a rectangular channel for a given unit discharge q = Q/b?',
        formulaHint: 'y_c = (q^2 / g)^(1/3)',
        options: [
          'The depth that maximizes specific energy',
          'The depth that minimizes specific energy E for a given Q',
          'Always half the bankfull depth',
          'Independent of gravity g',
        ],
        correctIndex: 1,
        explanation:
          'Setting dE/dy = 0 yields Fr = 1 at critical depth y_c = (q^2/g)^(1/3), corresponding to minimum specific energy.',
      },
      {
        id: 'hh-6',
        prompt:
          'A vertical rectangular sluice gate 3.0 m wide holds back water to a depth of 4.0 m on the upstream side (air downstream). What is the total hydrostatic force on the gate? (gamma = 9.81 kN/m^3)',
        formulaHint: 'F = gamma · h_bar · A',
        options: ['235.4 kN', '470.9 kN', '117.7 kN', '313.9 kN'],
        correctIndex: 0,
        explanation: 'h_bar = 4.0/2 = 2.0 m; A = 3.0 × 4.0 = 12 m^2; F = 9.81 × 2.0 × 12 = 235.44 kN.',
      },
      {
        id: 'hh-7',
        prompt:
          'Which hydraulic transition is characterized by significant energy dissipation as flow changes abruptly from supercritical to subcritical?',
        options: [
          'Laminar entrance flow',
          'Hydraulic jump',
          'Venturi contraction',
          'Steady uniform drawdown',
        ],
        correctIndex: 1,
        explanation:
          'A hydraulic jump transitions rapidly from shallow supercritical depth (y1 < yc) to deeper subcritical sequent depth (y2 > yc) with turbulent energy loss.',
      },
      {
        id: 'hh-8',
        prompt:
          'Time of concentration (Tc) used in stormwater IDF curves represents:',
        options: [
          'Total duration of a 100-year storm event',
          'Time for runoff from the hydraulically most distant point in the watershed to reach the outlet',
          'Time required to drain a detention basin completely',
          'Infiltration recovery time between storms',
        ],
        correctIndex: 1,
        explanation:
          'Peak discharge in the Rational Method assumes storm duration equals Tc so the entire drainage basin contributes simultaneously at the outlet.',
      },
      {
        id: 'hh-9',
        prompt:
          'In Manning’s equation in US Customary units (ft, s), what constant replaces 1.0 in the numerator?',
        options: ['0.750', '1.486', '2.205', '3.281'],
        correctIndex: 1,
        explanation: 'Converting m^(1/3)/s to ft^(1/3)/s introduces 3.2808^(1/3) = 1.486 in US Customary Manning’s formula.',
      },
      {
        id: 'hh-10',
        prompt:
          'What does the Energy Grade Line (EGL) always lie above the Hydraulic Grade Line (HGL) by?',
        options: [
          'Elevation head z',
          'Pressure head p / gamma',
          'Velocity head V^2 / (2g)',
          'Pump head h_p',
        ],
        correctIndex: 2,
        explanation: 'EGL = z + p/gamma + V^2/(2g) and HGL = z + p/gamma, so EGL - HGL = V^2/(2g).',
      },
    ],
  },
  {
    id: 'transportation-cad',
    title: 'Transportation, Surveying & CAD Standards',
    courseCode: 'CE-380',
    difficulty: 'Design Practice',
    estimatedMinutes: 12,
    passingPercent: 80,
    description:
      'Covers stopping sight distance, vertical parabolic curves, horizontal superelevation, differential leveling, and Civil 3D / CAD layer standards.',
    questions: [
      {
        id: 'tc-1',
        prompt:
          'In AASHTO highway design, Stopping Sight Distance (SSD) consists of which two components?',
        options: [
          'Perception-reaction distance + braking distance',
          'Passing distance + lane-change distance',
          'Curve spiral length + tangent runout',
          'Gap acceptance + signal yellow interval',
        ],
        correctIndex: 0,
        explanation:
          'SSD = d_reaction + d_braking = 1.47·V·t_r + V^2 / (30((a/32.2) ± G)) in US units (with standard t_r = 2.5 s).',
      },
      {
        id: 'tc-2',
        prompt:
          'A symmetrical crest vertical curve connects an entrance grade g1 = +3.0% to an exit grade g2 = -2.0% over length L = 250 m. What is the rate of vertical curvature K?',
        formulaHint: 'K = L / |g2 - g1|',
        options: ['50 m/%', '250 m/%', '125 m/%', '25 m/%'],
        correctIndex: 0,
        explanation: 'Algebraic grade change A = |-2.0 - 3.0| = 5.0%. K = L / A = 250 / 5.0 = 50 m per percent change in grade.',
      },
      {
        id: 'tc-3',
        prompt:
          'In a closed differential leveling loop, a Backsight (BS) of 2.15 m is read on Benchmark A (Elevation = 100.00 m), and a Foresight (FS) of 1.40 m is read on Turning Point 1. What is the elevation of TP1?',
        formulaHint: 'HI = Elev + BS; New Elev = HI - FS',
        options: ['99.25 m', '100.75 m', '103.55 m', '100.00 m'],
        correctIndex: 1,
        explanation: 'Height of Instrument HI = 100.00 + 2.15 = 102.15 m. Elevation at TP1 = 102.15 - 1.40 = 100.75 m.',
      },
      {
        id: 'tc-4',
        prompt:
          'In the fundamental horizontal curve equilibrium equation e + f = V^2 / (127 · R) (SI: V in km/h, R in m), what does "e" represent?',
        options: [
          'Eccentricity of the spiral',
          'Roadway superelevation rate (m/m)',
          'Side friction factor',
          'Lane widening offset',
        ],
        correctIndex: 1,
        explanation:
          'e is the transverse roadway banking (superelevation) assisting side friction f to counter centrifugal lateral acceleration.',
      },
      {
        id: 'tc-5',
        prompt:
          'Under the U.S. National CAD Standard (NCS) layer naming convention (e.g., C-ROAD-CNTR), what does the initial discipline prefix "C-" denote?',
        options: ['Concrete', 'Civil', 'Construction Only', 'Conceptual'],
        correctIndex: 1,
        explanation:
          'In NCS, "C-" designates Civil engineering drawings, followed by major group ("ROAD") and minor group ("CNTR").',
      },
      {
        id: 'tc-6',
        prompt:
          'In traffic engineering, if Peak Hour Volume is 1,800 veh/hr and Peak Hour Factor (PHF) is 0.90, what is the peak 15-minute flow rate (v_15 expressed in veh/hr)?',
        formulaHint: 'v = V / PHF',
        options: ['1,620 veh/hr', '2,000 veh/hr', '450 veh/hr', '1,800 veh/hr'],
        correctIndex: 1,
        explanation: 'Equivalent hourly flow rate during the peak 15 minutes = 1,800 / 0.90 = 2,000 veh/hr.',
      },
      {
        id: 'tc-7',
        prompt:
          'What is the standard driver eye height and object height specified by AASHTO Green Book for Stopping Sight Distance on vertical curves?',
        options: [
          '1.08 m (3.5 ft) eye height and 0.60 m (2.0 ft) object height',
          '1.50 m eye height and 1.20 m object height',
          '0.90 m eye height and 0.15 m object height',
          '2.40 m truck eye height and 0.0 m roadway surface',
        ],
        correctIndex: 0,
        explanation:
          'AASHTO specifies 1.08 m (3.5 ft) passenger car eye height and 0.60 m (2.0 ft) taillight/object height for SSD crest curve design.',
      },
      {
        id: 'tc-8',
        prompt:
          'In Civil 3D, a "Corridor" object is dynamically built by combining which three primary design components?',
        options: [
          'Hatch, Polyline, and Dimension Style',
          'Alignment, Profile, and Assembly',
          'Contour, North Arrow, and Legend',
          'Pipe Network, Layer Filter, and Viewport',
        ],
        correctIndex: 1,
        explanation:
          'A Civil 3D Corridor sweeps a cross-sectional Assembly along a horizontal Alignment and vertical Profile.',
      },
      {
        id: 'tc-9',
        prompt:
          'In AASHTO flexible pavement design, what does ESAL stand for?',
        options: [
          'Equivalent Single Axle Load (18-kip standard)',
          'Effective Subgrade Aggregate Layer',
          'Elastic Soil Attenuation Limit',
          'Estimated Surface Asphalt Life',
        ],
        correctIndex: 0,
        explanation:
          'Mixed truck axle loads are converted into cumulative 18,000-lb (80 kN) Equivalent Single Axle Loads (ESALs) to size pavement thickness.',
      },
      {
        id: 'tc-10',
        prompt:
          'When calculating highway earthwork volumes between two stations 50 m apart with end areas A1 = 42 m^2 and A2 = 58 m^2 using the Average End Area method, the volume is:',
        formulaHint: 'V = L · (A1 + A2) / 2',
        options: ['2,500 m^3', '5,000 m^3', '1,250 m^3', '2,450 m^3'],
        correctIndex: 0,
        explanation: 'V = 50 × (42 + 58) / 2 = 50 × 50 = 2,500 m^3.',
      },
    ],
  },
];

export interface StarterThreadSeed {
  title: string;
  body: string;
  courseCode: CourseCode;
  topicType: TopicType;
  equationSnippet?: string;
  diagramCaption?: string;
  starterReply: {
    body: string;
    equationSnippet?: string;
  };
}

export const STARTER_THREADS: StarterThreadSeed[] = [
  {
    title: 'How do you handle a clockwise concentrated moment jump on a BMD?',
    body: 'In CE 201 homework, I always mix up which direction a concentrated couple moment jumps on the Bending Moment Diagram when moving from left to right. If an external clockwise moment of 25 kN·m acts at x = 3 m, does M(x) jump UP or DOWN at x = 3 m?',
    courseCode: 'CE-201',
    topicType: 'Concept Question',
    equationSnippet: 'M_right - M_left = +M_cw  (using standard bottom-tension positive sign convention)',
    starterReply: {
      body: 'Cut the beam right before x = 3 m and right after x = 3 m. With standard positive bending (bottom fibers in tension, counter-clockwise on the right face), summing moments shows an external clockwise couple forces M to jump UPWARD by +25 kN·m moving left-to-right.',
      equationSnippet: 'Delta M = +25 kN·m (upward jump for clockwise applied couple)',
    },
  },
  {
    title: 'Water table behind a cantilever retaining wall: do you multiply water by Ka?',
    body: 'Working through a Rankine active earth pressure problem for CE 340 where the water table sits 2.5 m below the top of a 6 m wall. Should the lateral pressure at the base include Ka multiplied by the pore water pressure u, or only Ka multiplied by the submerged effective vertical stress?',
    courseCode: 'CE-340',
    topicType: 'Problem Walkthrough',
    equationSnippet: "sigma'_h = Ka · sigma'_v   and   sigma_h,total = Ka · sigma'_v + u",
    starterReply: {
      body: 'Never multiply pore water pressure u by Ka! Water has zero shear strength so its lateral pressure coefficient is 1.0 in every direction. Compute effective vertical stress sigma’_v first, multiply only sigma’_v by Ka, and then add full hydrostatic pressure u = gamma_w · z_w.',
      equationSnippet: "sigma_h = Ka · (gamma' · z_w + gamma_dry · z_dry) + gamma_w · z_w",
    },
  },
  {
    title: 'Best free online certifications to finish before summer civil internships',
    body: 'I am a sophomore civil engineering student looking for free, legitimate technical certifications I can put on a resume before applying for transportation and site development internships. Which ones actually take under 10 hours and are respected by hiring managers?',
    courseCode: 'CERT-FREE',
    topicType: 'Certification Guide',
    starterReply: {
      body: 'Start with FEMA IS-100.C and IS-200.C (100% free official certificates, ~2 hrs each), then get the free Autodesk Student License for Civil 3D and complete one corridor + grading tutorial, and download EPA SWMM or HEC-RAS so you can list actual modeling tools on your resume.',
    },
  },
  {
    title: 'ACI 318 transition zone check when net tensile strain eps_t falls under 0.005',
    body: 'In CE 360 concrete beam design, our professor gave us an existing beam where c/d_t came out to 0.42. How do we adjust phi instead of blindly using 0.90?',
    courseCode: 'CE-360',
    topicType: 'Problem Walkthrough',
    equationSnippet: 'eps_t = 0.003 · (d_t - c) / c ;  phi = 0.65 + 0.25 · (eps_t - 0.002) / 0.003',
    starterReply: {
      body: 'At c/d_t = 0.42, eps_t = 0.003 · (1 - 0.42)/0.42 = 0.00414, which is between 0.002 and 0.005 (transition zone). Plugging into the linear interpolation gives phi = 0.65 + 0.25 · (0.00414 - 0.002)/0.003 = 0.828 instead of 0.90.',
      equationSnippet: 'phi = 0.828 (transition zone, valid >= 0.004 minimum for beams)',
    },
  },
];
