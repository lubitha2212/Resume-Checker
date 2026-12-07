import pdf from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';

export async function extractResumeText(file) {
  let text = '';
  if (file.mimetype === 'application/pdf') {
    const result = await pdf(file.buffer);
    text = result.text;
  } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    text = result.value;
  } else {
    const error = new Error('Only PDF and DOCX files are supported');
    error.status = 400;
    throw error;
  }
  text = text.replace(/\r/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length < 40) {
    const error = new Error('Could not extract enough text. If this is a scanned PDF, use a text-based PDF or DOCX.');
    error.status = 400;
    throw error;
  }
  return text.slice(0, 60000);
}
