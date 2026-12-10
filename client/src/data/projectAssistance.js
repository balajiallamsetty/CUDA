export const PROJECT_ASSISTANCE = {
  hero: {
    audienceTag: 'For B.Tech, B.E. and M.Tech students',
    headline: 'Build and present your final-year technical project.',
    support:
      'Get help choosing a scope, building features, documenting your work and preparing your demo.',
    primaryCta: {
      label: 'Start a project',
      to: '/register?next=%2Fdashboard%2Frequests%2Fnew&service=project-assistance',
    },
    secondaryCta: { label: 'Explore project assistance', to: '/project-assistance' },
  },
  values: [
    { title: 'Scope & planning', text: 'Clarify the problem statement, stack, and a realistic milestone plan.' },
    { title: 'Feature development', text: 'Hands-on technical assistance for web, full-stack, and AI features.' },
    { title: 'AI / ML support', text: 'Help structuring datasets, model pipelines, evaluation, and app integration.' },
    { title: 'Documentation', text: 'Organize architecture diagrams, technical write-ups, and project reports.' },
    { title: 'Demo preparation', text: 'Prepare slides, walkthroughs, and viva talking points.' },
  ],
  inquiryFlow: [
    {
      step: 1,
      title: 'Create an account and share your brief',
      text: 'Choose Project Assistance, describe your topic, stack preference, and timeline.',
    },
    {
      step: 2,
      title: 'Align on scope and milestones',
      text: 'Review technical feasibility, deliverable format, and milestone checkpoints.',
    },
    {
      step: 3,
      title: 'Build and track progress',
      text: 'Follow feature build updates, files, and messages in your project workspace.',
    },
    {
      step: 4,
      title: 'Prepare docs and final demo',
      text: 'Test key user flows, finalize documentation, and rehearse your presentation.',
    },
  ],
  process: [
    { step: 1, title: 'Create your account', text: 'Register with your student details.' },
    { step: 2, title: 'Submit your requirement', text: 'Share idea, category, stack preference, and timeline.' },
    { step: 3, title: 'Discuss & plan', text: 'Align on scope, tech choices, and milestones.' },
    { step: 4, title: 'Build with guidance', text: 'Develop features with technical assistance.' },
    { step: 5, title: 'Test & refine', text: 'Debug, validate flows, and harden the demo path.' },
    { step: 6, title: 'Document & present', text: 'Finalize docs, slides, and presentation readiness.' },
  ],
  deliverables: [
    'Project idea discussion and technology selection',
    'Architecture and implementation guidance',
    'Development assistance for core features',
    'Database / API support where applicable',
    'Testing and debugging help',
    'Documentation structure and review',
    'Presentation and demo preparation',
  ],
  deliverablesHeading: 'What you receive',
  deliverablesIntro: 'Support and outputs that help you finish a working academic project — not a guaranteed grade.',
  audiences: [
    'B.Tech / B.E. 4th-year students',
    'M.Tech students',
    'Students needing academic project development help',
    'Students seeking technical consultation and demos',
  ],
  faqs: [
    {
      q: 'What is Project Assistance?',
      a: 'CUDA Solutions helps students plan, build, document, and present technical academic projects with guidance and development support — not guaranteed grades or college approvals.',
    },
    {
      q: 'Who is it for?',
      a: 'Primarily final-year B.Tech, B.E., and M.Tech students who need structured help turning an idea into a working project.',
    },
    {
      q: 'Do I need an account?',
      a: 'Creating an account lets you submit a tracked project brief and follow milestone updates in your dashboard. For general questions before registering, you can use the Contact page.',
    },
    {
      q: 'What technologies do you support?',
      a: 'Common stacks include web and full-stack apps, AI/ML, generative AI, data science, NLP, cloud, computer vision, cybersecurity, and software engineering. Share your preference in your brief.',
    },
  ],
  ecosystemNote:
    'Project Assistance and Web Development & Digital Solutions are open today. Additional AI, campus, and event services are listed in Services as they open.',
};

export const STUDENT_STATUS_LABELS = {
  NEW: 'Submitted',
  CONTACTED: 'Under review',
  QUALIFIED: 'Discussion',
  PROPOSAL: 'In progress',
  NEGOTIATION: 'In progress',
  WON: 'Completed',
  LOST: 'Cancelled',
};
