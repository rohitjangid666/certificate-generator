import { useRef } from 'react';

import moment from 'moment';
import html2canvas from 'html2canvas';
import { PDFDocument } from 'pdf-lib';

import styles from '../assets/styles/certificateGenerator.module.scss';

const Certificate = ({ fullName, course, dateOfConductStart, dateOfConductEnd, signature, signatureDetails }) => {
  const certificateRef = useRef(null);

  const handleDownload = async () => {
    if (!certificateRef.current) {
      alert('Something went wrong! Please again later');
      return;
    }

    try {
      // use html2canvas to capture a screenshot of the certificate element
      const canvas = await html2canvas(certificateRef.current);
      const imgData = canvas.toDataURL('image/png');
      
      // create a new pdf-lib instance and add the screenshot as an image
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([1000, 670]);
      const pngImage = await pdfDoc.embedPng(imgData);
      
      page.drawImage(pngImage, {
        x: 0,
        y: 0,
        width: 1000,
        height: 670,
      });

      // download the pdf file
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${fullName.split(' ').join('_')}_certificate.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.log(`error: `, error);
    }
  };

  return (
    <>
      <div ref={certificateRef} className={styles.certificateWrapper}>
        <div className={styles.certificateContainer}>
          <div>Logo Here</div>

          <h1>CERTIFICATE OF APPRECIATION</h1>

          <span className={styles.smallText}>This certificate is proudly awarded to</span>

          <p className={styles.primaryItalicText}>{fullName}</p>

          <span className={styles.smallText}>for successfully completing the course</span>

          <h2>{course}</h2>

          <span className={styles.smallText}>{`conducted from ${
            dateOfConductStart ? moment(dateOfConductStart).format('MMMM YYYY') : '-'
          } to ${dateOfConductEnd ? moment(dateOfConductEnd).format('MMMM YYYY') : '-'}`}</span>

          <div className={styles.signatureBlock}>
            <img className={styles.signatureImage} src={signature.preview} alt='' />

            <span className={styles.horizontalBar} />

            <span className={styles.smallText}>{signatureDetails}</span>
          </div>
        </div>
      </div>

      <button style={{ marginTop: ' 3rem' }} onClick={handleDownload}>
        Download PDF
      </button>
    </>
  );
};

export default Certificate;
