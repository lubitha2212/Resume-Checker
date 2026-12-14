
import PDFDocument from 'pdfkit';

export function generateAnalysisPDF(analysis) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 55,
          bottom: 55,
          left: 55,
          right: 55
        },
        bufferPages: true
      });

      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 110;

      const safeText = (value, fallback = 'Not available') =>
        typeof value === 'string' && value.trim()
          ? value.trim()
          : fallback;

      const addSection = (heading, content) => {
        if (doc.y > 700) {
          doc.addPage();
        }

        doc.moveDown(0.8);

        doc
          .font('Helvetica-Bold')
          .fontSize(13)
          .fillColor('#5636A8')
          .text(heading);

        doc.moveDown(0.35);

        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#333333');

        if (Array.isArray(content) && content.length > 0) {
          content.forEach(item => {
            let displayText;

            if (typeof item === 'string') {
              displayText = item;
            } else if (item && typeof item === 'object') {
              const skill = item.skill || 'Unknown skill';
              const reason = item.reason || '';

              displayText = reason
                ? `${skill} — ${reason}`
                : skill;
            } else {
              displayText = String(item);
            }

            doc.text(`• ${safeText(displayText)}`, {
              width: contentWidth,
              indent: 8,
              lineGap: 4
            });

            doc.moveDown(0.2);
          });
        } else {
          doc.text('No information available yet.', {
            width: contentWidth
          });
        }
      };

      // Header
      doc
        .font('Helvetica-Bold')
        .fontSize(22)
        .fillColor('#5636A8')
        .text('AI RESUME CHECKER');

      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#777777')
        .text('Resume Analysis Report');

      doc.moveDown(1.5);

      // 1. Candidate name
      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#333333')
        .text('Candidate Name');

      doc
        .font('Helvetica')
        .fontSize(11)
        .text(safeText(analysis.candidateName));

      // 2. Overall ATS score
      doc.moveDown(1);

      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#333333')
        .text('Overall ATS Score');

      doc
        .font('Helvetica-Bold')
        .fontSize(25)
        .fillColor('#5636A8')
        .text(`${Number(analysis.overallScore) || 0}/100`);

      // 3–6. Skills and recommendations
      addSection('Matched Skills', analysis.matchedSkills);
      addSection('Partially Matched Skills', analysis.partialSkills);
      addSection('Missing Skills', analysis.missingSkills);
      addSection('Suggestions and Recommendations', analysis.suggestions);

      // 7. Formatting feedback — always last section
      addSection(
        'Resume Formatting Feedback',
        analysis.formattingFeedback
      );

      // Footer on every page
      const range = doc.bufferedPageRange();

      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);

        doc
          .font('Helvetica')
          .fontSize(8)
          .fillColor('#888888')
          .text(
            `AI Resume Checker | Page ${i + 1} of ${range.count}`,
            55,
            doc.page.height - 35,
            {
              width: contentWidth,
              align: 'center'
            }
          );
      }

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
}
