
import 'dotenv/config';
import { analyzeWithGemini } from './src/services/geminiService.js';

const resume = `
Candidate Name: Arun Kumar
Education: B.E. Computer Science Engineering
Skills: Java, MySQL, HTML, CSS, Git
Projects:
- Student Management System using Java and MySQL.
- Portfolio Website using HTML and CSS.
Experience:
- Software Development Intern.
- Worked on application development and database operations.
`;

const jobDescription = `
Junior Java Developer

Required skills:
Java, Spring Boot, SQL, MySQL, HTML, CSS,
REST API, Git and Problem Solving.
`;

try {
  console.log('Testing Gemini API...\n');

  const result = await analyzeWithGemini(
    resume,
    jobDescription,
    'Junior Java Developer'
  );

  console.log('GEMINI API SUCCESS!\n');
  console.log(JSON.stringify(result, null, 2));

} catch (error) {
  console.error('\nGEMINI API TEST FAILED:');
  console.error(error.message);
}
