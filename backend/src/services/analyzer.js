
const SKILL_CATALOG = [
  { name: 'Java', aliases: ['Java'] },
  { name: 'Python', aliases: ['Python'] },
  { name: 'JavaScript', aliases: ['JavaScript', 'JS'] },
  { name: 'TypeScript', aliases: ['TypeScript', 'TS'] },
  { name: 'C', aliases: ['C'] },
  { name: 'C++', aliases: ['C++'] },
  { name: 'C#', aliases: ['C#', 'C Sharp'] },
  { name: 'React', aliases: ['React', 'React.js'] },
  { name: 'Node.js', aliases: ['Node.js', 'Node'] },
  { name: 'Express', aliases: ['Express', 'Express.js'] },
  { name: 'MongoDB', aliases: ['MongoDB'] },
  {
    name: 'SQL',
    aliases: ['SQL', 'Structured Query Language'],
    related: ['MySQL', 'PostgreSQL']
  },
  { name: 'MySQL', aliases: ['MySQL'] },
  { name: 'PostgreSQL', aliases: ['PostgreSQL'] },
  { name: 'Spring Boot', aliases: ['Spring Boot'] },
  { name: 'HTML', aliases: ['HTML', 'HTML5'] },
  { name: 'CSS', aliases: ['CSS', 'CSS3'] },
  { name: 'Tailwind CSS', aliases: ['Tailwind CSS', 'Tailwind'] },
  { name: 'REST API', aliases: ['REST API', 'REST APIs', 'RESTful API'] },
  { name: 'Git', aliases: ['Git'] },
  { name: 'GitHub', aliases: ['GitHub'] },
  { name: 'AWS', aliases: ['AWS', 'Amazon Web Services'] },
  { name: 'Azure', aliases: ['Azure', 'Microsoft Azure'] },
  { name: 'Docker', aliases: ['Docker'] },
  { name: 'Kubernetes', aliases: ['Kubernetes', 'K8s'] },
  { name: 'Selenium', aliases: ['Selenium'] },
  { name: 'JUnit', aliases: ['JUnit'] },
  { name: 'Postman', aliases: ['Postman'] },
  { name: 'MERN', aliases: ['MERN', 'MERN Stack'] },
  { name: 'Agile', aliases: ['Agile', 'Agile Methodology'] },
  { name: 'Data Structures', aliases: ['Data Structures', 'DSA'] },
  { name: 'Algorithms', aliases: ['Algorithms'] },
  { name: 'Problem Solving', aliases: ['Problem Solving'] },
  { name: 'Communication', aliases: ['Communication'] },
  { name: 'Teamwork', aliases: ['Teamwork', 'Team Work'] },
  { name: 'Leadership', aliases: ['Leadership', 'Team Lead'] },
  {
    name: 'AIML',
    aliases: ['AIML', 'Artificial Intelligence and Machine Learning'],
    related: ['AI/ML Fundamentals', 'AI ML Fundamentals', 'Machine Learning', 'Artificial Intelligence']
  },
  {
    name: 'NLP',
    aliases: ['NLP', 'Natural Language Processing']
  },
  { name: 'Excel', aliases: ['Excel', 'Microsoft Excel'] },
  { name: 'Power BI', aliases: ['Power BI'] }
];

const normalize = value =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasTerm = (text, term) => {
  const source = ` ${normalize(text)} `;
  const target = ` ${normalize(term)} `;
  return source.includes(target);
};

const unique = array => [...new Set(array)];

function findSkillEvidence(text, terms = []) {
  return terms.find(term => hasTerm(text, term)) || null;
}

function extractSkills(text) {
  return SKILL_CATALOG
    .filter(skill =>
      findSkillEvidence(text, skill.aliases)
    )
    .map(skill => skill.name);
}

function classifySkills(resume, requiredSkills) {
  const matchedSkills = [];
  const partialSkills = [];
  const missingSkills = [];

  for (const skill of requiredSkills) {
    const definition = SKILL_CATALOG.find(item => item.name === skill);

    const exactEvidence = findSkillEvidence(
      resume,
      definition?.aliases || [skill]
    );

    if (exactEvidence) {
      matchedSkills.push(skill);
      continue;
    }

    const relatedEvidence = findSkillEvidence(
      resume,
      definition?.related || []
    );

    if (relatedEvidence) {
      partialSkills.push({
        skill,
        evidence: relatedEvidence
      });
    } else {
      missingSkills.push(skill);
    }
  }

  return { matchedSkills, partialSkills, missingSkills };
}

function calculateSkillScore(matched, partial, required) {
  if (!required.length) return 70;

  const earnedPoints = matched.length + (partial.length * 0.5);

  return Math.round((earnedPoints / required.length) * 100);
}

export function analyzeResume(resume, jd, jobTitle = 'Target role') {
  const resumeSkills = extractSkills(resume);
  const jdSkills = extractSkills(jd);

  const requiredSkills = jdSkills.length
    ? jdSkills
    : ['Communication', 'Problem Solving'];

  const {
    matchedSkills,
    partialSkills,
    missingSkills
  } = classifySkills(resume, requiredSkills);

  const partialSkillNames = partialSkills.map(item => item.skill);

  const skillScore = calculateSkillScore(
    matchedSkills,
    partialSkills,
    requiredSkills
  );

  // Experience estimation
  const expTerms = [
    'internship',
    'intern',
    'experience',
    'developed',
    'worked',
    'years'
  ];

  const expHits = expTerms.filter(term => hasTerm(resume, term)).length;
  const expScore = Math.min(100, 35 + expHits * 11);

  // Education estimation
  const educationTerms = [
    'bachelor',
    'b.e',
    'b.tech',
    'b.sc',
    'master',
    'degree',
    'university',
    'college',
    'education'
  ];

  const eduHits = educationTerms.filter(term =>
    hasTerm(resume, term)
  ).length;

  const eduScore = Math.min(100, 30 + eduHits * 12);

  // Project and domain estimation
  const projectTerms = [
    'project',
    'application',
    'built',
    'implemented',
    'designed',
    'system',
    'database',
    'api'
  ];

  const projectHits = projectTerms.filter(term =>
    hasTerm(resume, term)
  ).length;

  const domainOverlap = matchedSkills.length + partialSkills.length * 0.5;

  const projectScore = Math.min(
    100,
    Math.round((projectHits * 9) + (domainOverlap * 8) + 20)
  );

  // Weighted ATS score
  const categories = [
    {
      name: 'Skills match',
      score: skillScore,
      weight: 40,
      details: `${matchedSkills.length} exact matches and ${partialSkills.length} partial matches out of ${requiredSkills.length} detected job skills`
    },
    {
      name: 'Experience relevance',
      score: expScore,
      weight: 15,
      details: 'Estimated from experience and contribution language'
    },
    {
      name: 'Education match',
      score: eduScore,
      weight: 15,
      details: 'Estimated from education-related terms'
    },
    {
      name: 'Projects & domain',
      score: projectScore,
      weight: 30,
      details: 'Estimated from project, implementation and domain evidence'
    }
  ];

  const overallScore = Math.round(
    categories.reduce(
      (sum, category) =>
        sum + category.score * category.weight / 100,
      0
    )
  );

  // Improvement suggestions
  const suggestions = [];

  if (missingSkills.length) {
    suggestions.push(
      `Add evidence for relevant missing skills where accurate: ${missingSkills.join(', ')}.`
    );
  }

  if (partialSkills.length) {
    suggestions.push(
      `Strengthen evidence for related skills: ${partialSkills.map(item => `${item.skill} (resume mentions ${item.evidence})`).join(', ')}.`
    );
  }

  if (
    !hasTerm(resume, 'summary') &&
    !hasTerm(resume, 'objective')
  ) {
    suggestions.push(
      'Add a concise 2–3 line professional summary tailored to the target role.'
    );
  }

  if (projectHits < 3) {
    suggestions.push(
      'Expand project descriptions with the problem, your contribution, technologies, and measurable outcome.'
    );
  }

  if (!hasTerm(resume, 'github')) {
    suggestions.push(
      'Include a GitHub or portfolio link with pinned, well-documented projects.'
    );
  }

  if (
    !hasTerm(resume, 'result') &&
    !hasTerm(resume, 'improved')
  ) {
    suggestions.push(
      'Use action verbs and measurable outcomes instead of listing responsibilities only.'
    );
  }

  if (
    !hasTerm(resume, 'bachelor') &&
    !hasTerm(resume, 'degree') &&
    !hasTerm(resume, 'education')
  ) {
    suggestions.push(
      'Make your education details, qualification and graduation year easy to find.'
    );
  }

  suggestions.push(
    'Keep headings conventional (Summary, Skills, Experience, Education, Projects) and use a clean, single-column layout.'
  );

  const keywords = unique([
    ...requiredSkills,
    ...['communication', 'problem solving', 'teamwork'].filter(
      keyword => hasTerm(jd, keyword)
    )
  ]);

  const level =
    overallScore >= 85 ? 'Excellent' :
    overallScore >= 75 ? 'Good' :
    overallScore >= 60 ? 'Average / Risky' :
    'Needs Improvement';

  const summary =
    `Your resume has an estimated ${overallScore}/100 compatibility with the ${jobTitle} role (${level}). ${matchedSkills.length} exact skill matches and ${partialSkills.length} partial matches were detected. Use the gaps and suggestions below to improve relevance; only add skills or experience you genuinely have.`;

  const candidateMatch = resume.match(
    /(?:name\s*[:|-]\s*)([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/
  );

  return {
    overallScore,
    categories,
    matchedSkills,
    partialSkills: partialSkillNames,
    missingSkills,
    keywords,
    suggestions,
    summary,
    candidateName: candidateMatch?.[1] || 'Candidate'
  };
}
