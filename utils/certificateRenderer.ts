import { jsPDF } from 'jspdf';
import { CertificateRecord } from '../types';

const CERT_WIDTH = 1400;
const CERT_HEIGHT = 990;

const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const drawCornerOrnament = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sx: number,
  sy: number
) => {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.strokeStyle = '#b89246';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(0, 0);
  ctx.lineTo(48, 0);
  ctx.stroke();

  ctx.fillStyle = '#b89246';
  ctx.beginPath();
  ctx.arc(10, 10, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#10223d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(12, 36);
  ctx.quadraticCurveTo(12, 12, 36, 12);
  ctx.stroke();
  ctx.restore();
};

const drawAcademyCrest = (ctx: CanvasRenderingContext2D, cx: number, cy: number) => {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer laurel glow ring
  ctx.strokeStyle = '#b89246';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 50, 0, Math.PI * 2);
  ctx.stroke();

  // Shield shape
  ctx.fillStyle = '#10223d';
  ctx.beginPath();
  ctx.moveTo(-32, -28);
  ctx.lineTo(32, -28);
  ctx.lineTo(32, 4);
  ctx.quadraticCurveTo(32, 28, 0, 40);
  ctx.quadraticCurveTo(-32, 28, -32, 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#b89246';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Open book inside shield
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(-11, -10, -19, -5);
  ctx.lineTo(-19, 13);
  ctx.quadraticCurveTo(-11, 8, 0, 14);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(11, -10, 19, -5);
  ctx.lineTo(19, 13);
  ctx.quadraticCurveTo(11, 8, 0, 14);
  ctx.closePath();
  ctx.fill();

  // Star above book
  ctx.fillStyle = '#e0b963';
  ctx.beginPath();
  ctx.arc(0, -16, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

const drawOfficialSeal = (ctx: CanvasRenderingContext2D, cx: number, cy: number, code: string) => {
  ctx.save();
  ctx.translate(cx, cy);

  // Ribbon tails
  ctx.fillStyle = '#8b2434';
  ctx.beginPath();
  ctx.moveTo(-14, 34);
  ctx.lineTo(-26, 74);
  ctx.lineTo(-12, 66);
  ctx.lineTo(-2, 74);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(14, 34);
  ctx.lineTo(2, 74);
  ctx.lineTo(12, 66);
  ctx.lineTo(26, 74);
  ctx.closePath();
  ctx.fill();

  // Outer gold scalloped seal
  const spikes = 28;
  ctx.fillStyle = '#b89246';
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i * Math.PI) / spikes;
    const radius = i % 2 === 0 ? 54 : 48;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Inner navy seal ring
  ctx.fillStyle = '#10223d';
  ctx.beginPath();
  ctx.arc(0, 0, 41, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#e8c77b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 35, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f5dc99';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('OFFICIAL SEAL', 0, -14);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('VERIFIED', 0, 2);
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#f5dc99';
  ctx.fillText(`#${code}`, 0, 17);

  ctx.restore();
};

export const renderCertificateCanvas = (cert: CertificateRecord): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = CERT_WIDTH;
  canvas.height = CERT_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize certificate canvas');
  }

  // Warm parchment background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CERT_HEIGHT);
  bgGrad.addColorStop(0, '#fdfbf4');
  bgGrad.addColorStop(0.5, '#f9f4e7');
  bgGrad.addColorStop(1, '#fdfbf4');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CERT_WIDTH, CERT_HEIGHT);

  // Subtle watermark circle
  ctx.save();
  ctx.globalAlpha = 0.04;
  ctx.strokeStyle = '#10223d';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(CERT_WIDTH / 2, CERT_HEIGHT / 2 + 20, 270, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer navy border
  ctx.strokeStyle = '#10223d';
  ctx.lineWidth = 22;
  ctx.strokeRect(24, 24, CERT_WIDTH - 48, CERT_HEIGHT - 48);

  // Middle gold pinstripe
  ctx.strokeStyle = '#b89246';
  ctx.lineWidth = 5;
  ctx.strokeRect(46, 46, CERT_WIDTH - 92, CERT_HEIGHT - 92);

  // Inner thin navy frame
  ctx.strokeStyle = '#10223d';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 60, CERT_WIDTH - 120, CERT_HEIGHT - 120);

  // Ornamental corners
  drawCornerOrnament(ctx, 74, 74, 1, 1);
  drawCornerOrnament(ctx, CERT_WIDTH - 74, 74, -1, 1);
  drawCornerOrnament(ctx, 74, CERT_HEIGHT - 74, 1, -1);
  drawCornerOrnament(ctx, CERT_WIDTH - 74, CERT_HEIGHT - 74, -1, -1);

  // Academy emblem crest
  drawAcademyCrest(ctx, CERT_WIDTH / 2, 148);

  // Academy name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#10223d';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('HOGAAN ENGLISH LANGUAGE ACADEMY', CERT_WIDTH / 2, 232);

  // Gold divider rule
  ctx.strokeStyle = '#b89246';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH / 2 - 190, 258);
  ctx.lineTo(CERT_WIDTH / 2 + 190, 258);
  ctx.stroke();

  // Certificate heading
  ctx.fillStyle = '#b89246';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('CERTIFICATE', CERT_WIDTH / 2, 318);

  ctx.fillStyle = '#10223d';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('OF COMPLETION', CERT_WIDTH / 2, 368);

  // Subtitle
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('THIS IS TO CERTIFY THAT', CERT_WIDTH / 2, 428);

  // Student Name
  const nameText = cert.studentName.trim() || 'Student';
  let nameFontSize = 62;
  ctx.font = `italic bold ${nameFontSize}px Georgia, serif`;
  while (ctx.measureText(nameText).width > CERT_WIDTH - 320 && nameFontSize > 34) {
    nameFontSize -= 2;
    ctx.font = `italic bold ${nameFontSize}px Georgia, serif`;
  }
  ctx.fillStyle = '#10223d';
  ctx.fillText(nameText, CERT_WIDTH / 2, 496);

  // Line under student name
  const nameWidth = Math.min(Math.max(ctx.measureText(nameText).width + 80, 420), 900);
  ctx.strokeStyle = '#b89246';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH / 2 - nameWidth / 2, 536);
  ctx.lineTo(CERT_WIDTH / 2 + nameWidth / 2, 536);
  ctx.stroke();

  // Completion body text
  ctx.fillStyle = '#334155';
  ctx.font = '24px Georgia, serif';
  ctx.fillText(
    'has successfully completed the course and passed the official final examination for',
    CERT_WIDTH / 2,
    584
  );

  // Course Title
  ctx.fillStyle = '#10223d';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(cert.courseTitle.toUpperCase(), CERT_WIDTH / 2, 636);

  // Level & Score badge pill
  const badges: string[] = [];
  if (cert.level) badges.push(cert.level);
  if (typeof cert.scorePercent === 'number') {
    const grade = cert.scorePercent >= 90 ? 'Distinction' : cert.scorePercent >= 80 ? 'Merit' : 'Passed';
    badges.push(`Exam Score: ${cert.scorePercent}% (${grade})`);
  }
  if (badges.length > 0) {
    const badgeText = badges.join('   •   ');
    ctx.font = 'bold 19px sans-serif';
    const bw = Math.min(ctx.measureText(badgeText).width + 58, CERT_WIDTH - 240);
    const bx = CERT_WIDTH / 2 - bw / 2;
    const by = 674;
    drawRoundedRect(ctx, bx, by, bw, 46, 23);
    ctx.fillStyle = '#10223d';
    ctx.fill();
    ctx.strokeStyle = '#b89246';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f5dc99';
    ctx.fillText(badgeText, CERT_WIDTH / 2, by + 23);
  }

  // Official metadata (left)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`Date of Issue: ${cert.issueDate}`, 130, 778);
  ctx.fillText(`Verification Code: ${cert.code}`, 130, 804);
  if (cert.referenceNo) {
    ctx.fillText(`Certificate No: ${cert.referenceNo}`, 130, 830);
  }

  // Official seal (center bottom)
  drawOfficialSeal(ctx, CERT_WIDTH / 2, 818, cert.code);

  // Signature lines
  ctx.strokeStyle = '#10223d';
  ctx.lineWidth = 2;
  // Left signature
  ctx.beginPath();
  ctx.moveTo(130, 872);
  ctx.lineTo(410, 872);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#10223d';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Academic Director', 270, 898);
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('HOGAAN ACADEMY', 270, 920);

  // Right signature
  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH - 410, 872);
  ctx.lineTo(CERT_WIDTH - 130, 872);
  ctx.stroke();

  ctx.fillStyle = '#10223d';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Academy Registrar', CERT_WIDTH - 270, 898);
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('HOGAAN ACADEMY', CERT_WIDTH - 270, 920);

  return canvas;
};

const loadImageElement = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load certificate image'));
    img.src = src;
  });
};

export const generateCertificatePreviewUrl = (cert: CertificateRecord): string => {
  return renderCertificateCanvas(cert).toDataURL('image/png');
};

export const downloadCertificatePng = async (cert: CertificateRecord): Promise<void> => {
  let pngDataUrl: string;
  if (cert.imageUrl) {
    const img = await loadImageElement(cert.imageUrl);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0);
    pngDataUrl = canvas.toDataURL('image/png');
  } else {
    pngDataUrl = renderCertificateCanvas(cert).toDataURL('image/png');
  }

  const link = document.createElement('a');
  link.href = pngDataUrl;
  link.download = `hogaan-certificate-${cert.code}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadCertificatePdf = async (cert: CertificateRecord): Promise<void> => {
  let width: number;
  let height: number;
  let imgData: string;

  if (cert.imageUrl) {
    const img = await loadImageElement(cert.imageUrl);
    width = img.naturalWidth || img.width;
    height = img.naturalHeight || img.height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0);
    imgData = canvas.toDataURL('image/jpeg', 0.95);
  } else {
    const canvas = renderCertificateCanvas(cert);
    width = canvas.width;
    height = canvas.height;
    imgData = canvas.toDataURL('image/jpeg', 0.95);
  }

  const orientation = width > height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [width, height],
  });
  pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
  pdf.save(`hogaan-certificate-${cert.code}.pdf`);
};
