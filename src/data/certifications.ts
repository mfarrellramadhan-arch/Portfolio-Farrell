export interface Certification {
  id: string;
  title: string;
  issuer: string;
  year: string;
  summary: string;
  description: string;
  skills: string[];
  image: string;
  credentialUrl?: string;
}

export const CERTIFICATIONS: Certification[] = [
  {
    id: 'ibm-llm-models',
    title: 'Introduction to LLM Models',
    issuer: 'IBM',
    year: '2026',
    summary:
      'Large language model architecture, prompting fundamentals, and applied AI workflows.',
    description:
      "Completed IBM's foundational training on transformer-based Large Language Models, covering tokenization, context windows, structured prompt engineering, and practical integration patterns for software workflows.",
    skills: ['LLM Architecture', 'Prompt Engineering', 'Generative AI Workflows'],
    image: '/certificates/ibm-llm-models.jpg',
  },
  {
    id: 'ibm-bob-tools',
    title: 'Aplikasi Tools IBM Bob',
    issuer: 'IBM',
    year: '2026',
    summary:
      'AI-assisted code refactoring, troubleshooting, and developer productivity workflows.',
    description:
      'Hands-on certification utilizing IBM Bob AI developer tooling to accelerate code analysis, automated refactoring, debugging, and structured software delivery.',
    skills: ['AI-Assisted Development', 'Code Refactoring', 'Debugging'],
    image: '/certificates/ibm-bob-tools.jpg',
  },
  {
    id: 'dicoding-python-web',
    title: 'Python & Web Development Coursework',
    issuer: 'Dicoding Indonesia',
    year: '2026',
    summary:
      'Core programming logic, semantic web structure, and backend fundamentals.',
    description:
      'Completed structured programming and web engineering coursework covering Python algorithmic fundamentals, semantic HTML5, responsive CSS layout architecture, and modern JavaScript DOM programming.',
    skills: ['Python', 'Semantic HTML', 'Responsive CSS', 'JavaScript'],
    image: '/certificates/dicoding-python-web.jpg',
  },
  {
    id: 'google-skills-arcade',
    title: 'Cloud & AI Skills Labs',
    issuer: 'Google Skills Arcade',
    year: '2026',
    summary:
      'Hands-on cloud infrastructure and generative AI lab completions.',
    description:
      'Completed interactive cloud engineering and generative AI laboratory challenges on Google Skills Arcade, practicing cloud resource configuration, API deployment, and AI model experimentation.',
    skills: ['Cloud Infrastructure', 'Generative AI Labs', 'API Integration'],
    image: '/certificates/google-skills-arcade.jpg',
  },
  {
    id: 'github-student-pack',
    title: 'Verified Student Developer Pack',
    issuer: 'GitHub',
    year: '2026',
    summary:
      'Verified academic developer status with GitHub Pro and production deployment tooling.',
    description:
      'Verified university Informatics undergraduate developer status granting access to GitHub Pro, GitHub Copilot Pro, cloud hosting credits, and industry-standard CI/CD production tooling.',
    skills: ['Git & GitHub Pro', 'GitHub Copilot', 'CI/CD Workflows'],
    image: '/certificates/github-student-pack.jpg',
  },
  {
    id: 'umy-robotic-competition',
    title: 'Electrical Shockwave Robotic Competition',
    issuer: 'UMY',
    year: '2026',
    summary:
      'Competitive robotics engineering and embedded hardware-software problem solving.',
    description:
      'Participated in the Electrical Shockwave Robotic Competition at Universitas Muhammadiyah Yogyakarta (UMY), collaborating on microcontroller logic, sensor calibration, and real-time hardware control under competition constraints.',
    skills: [
      'Embedded Systems',
      'Robotics Control',
      'Hardware-Software Integration',
    ],
    image: '/certificates/umy-robotic-competition.jpg',
  },
];
