import type { RoastResult, ShareCardFormat } from '../types/roast';

export interface ShareCardDimensions {
  width: number;
  height: number;
  label: string;
  subtitle: string;
}

export const SHARE_CARD_FORMATS: Record<ShareCardFormat, ShareCardDimensions> = {
  'instagram-feed': {
    width: 1080,
    height: 1350,
    label: 'Instagram Feed',
    subtitle: '1080 × 1350',
  },
  'instagram-story': {
    width: 1080,
    height: 1920,
    label: 'Instagram Story',
    subtitle: '1080 × 1920',
  },
  linkedin: {
    width: 1200,
    height: 1200,
    label: 'LinkedIn Square',
    subtitle: '1200 × 1200',
  },
};

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }
  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  if (lines.length === maxLines) {
    const joined = lines.join(' ');
    if (joined.length < text.trim().length) {
      lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,!?;:]*$/, '')}…`;
    }
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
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
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export interface RenderShareCardOptions {
  result: RoastResult;
  format: ShareCardFormat;
  referralUrl: string;
  optionalAdImageUrl?: string | null;
  includeOriginalImage?: boolean;
}

export async function renderShareCardToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderShareCardOptions
): Promise<void> {
  const {
    result,
    format,
    referralUrl,
    optionalAdImageUrl,
    includeOriginalImage = false,
  } = options;

  const { width, height } = SHARE_CARD_FORMATS[format];
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isStory = format === 'instagram-story';
  const isSquare = format === 'linkedin';
  const pad = isSquare ? 72 : 76;

  // 1. Vibrant Strawberry-to-Blackcurrant Editorial Gradient Background (zero black)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#D7192F');
  bgGrad.addColorStop(0.6, '#A3132C');
  bgGrad.addColorStop(1, '#3A1B4A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle Marmalade glow highlight
  const glow = ctx.createRadialGradient(
    width * 0.85,
    height * 0.14,
    20,
    width * 0.85,
    height * 0.14,
    width * 0.55
  );
  glow.addColorStop(0, 'rgba(242, 140, 27, 0.28)');
  glow.addColorStop(1, 'rgba(215, 25, 47, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 2. Top Brand Row
  let cursorY = isStory ? 112 : 84;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 50px "Sofia Sans Extra Condensed", "Hanken Grotesk", sans-serif';
  ctx.fillText('ROAST UR AD', pad, cursorY);

  ctx.fillStyle = '#FFF4E2';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  const badgeText = 'ROAST REPORT';
  const badgeWidth = ctx.measureText(badgeText).width;
  ctx.fillText(badgeText, width - pad - badgeWidth, cursorY - 6);

  cursorY += isStory ? 56 : 42;

  // 3. Cream Main Roast Card (#FFF4E2) with 3D offset flash shadow
  const cardX = pad;
  const cardY = cursorY;
  const cardW = width - pad * 2;
  const footerHeight = isStory ? 230 : 180;
  const cardH = height - cardY - footerHeight - 36;

  drawRoundedRect(ctx, cardX + 12, cardY + 14, cardW, cardH, 34);
  ctx.fillStyle = 'rgba(58, 27, 74, 0.42)';
  ctx.fill();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.fillStyle = '#FFF4E2';
  ctx.fill();

  const innerPad = 56;
  const innerX = cardX + innerPad;
  const innerW = cardW - innerPad * 2;
  let innerY = cardY + innerPad + 10;

  // Score Display
  ctx.fillStyle = '#696F79';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('CREATIVE SCORE', innerX, innerY);

  innerY += isStory ? 118 : 98;
  ctx.fillStyle = '#D7192F';
  ctx.font = '900 124px "Sofia Sans Extra Condensed", "Hanken Grotesk", sans-serif';
  const scoreStr = result.overallScore.toFixed(1);
  ctx.fillText(scoreStr, innerX, innerY);
  const scoreWidth = ctx.measureText(scoreStr).width;

  ctx.fillStyle = '#474C55';
  ctx.font = '800 46px "Sofia Sans Extra Condensed", "Hanken Grotesk", sans-serif';
  ctx.fillText('/ 10', innerX + scoreWidth + 14, innerY - 8);

  // Optional user-approved thumbnail on the right of the score header
  if (includeOriginalImage && optionalAdImageUrl) {
    try {
      const img = await loadImage(optionalAdImageUrl);
      const thumbSize = isStory ? 170 : 140;
      const thumbX = cardX + cardW - innerPad - thumbSize;
      const thumbY = cardY + innerPad;
      ctx.save();
      drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 20);
      ctx.clip();
      const scale = Math.max(thumbSize / img.width, thumbSize / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.drawImage(
        img,
        thumbX + (thumbSize - drawW) / 2,
        thumbY + (thumbSize - drawH) / 2,
        drawW,
        drawH
      );
      ctx.restore();
    } catch {
      // Skip image if canvas fails to load it
    }
  }

  // Divider line
  innerY += 36;
  ctx.strokeStyle = 'rgba(13, 15, 18, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(innerX, innerY);
  ctx.lineTo(innerX + innerW, innerY);
  ctx.stroke();

  // Verdict
  innerY += 50;
  ctx.fillStyle = '#B3122A';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('THE VERDICT', innerX, innerY);

  innerY += 48;
  ctx.fillStyle = '#0D0F12';
  ctx.font = isStory
    ? '800 44px "Sofia Sans Extra Condensed", "Hanken Grotesk", sans-serif'
    : '800 38px "Sofia Sans Extra Condensed", "Hanken Grotesk", sans-serif';
  const verdictLines = wrapLines(ctx, result.verdict, innerW, isStory ? 5 : 3);
  for (const line of verdictLines) {
    ctx.fillText(line, innerX, innerY);
    innerY += isStory ? 52 : 44;
  }

  // The Roast Block (Blackcurrant #3A1B4A)
  innerY += isStory ? 34 : 18;
  const roastBoxTop = innerY;
  ctx.font = isStory
    ? '600 32px "Hanken Grotesk", sans-serif'
    : '600 28px "Hanken Grotesk", sans-serif';
  const roastLines = wrapLines(
    ctx,
    `"${result.roastLine}"`,
    innerW - 56,
    isStory ? 6 : 4
  );
  const roastLineHeight = isStory ? 46 : 40;
  const roastBoxHeight = 68 + roastLines.length * roastLineHeight + 28;

  drawRoundedRect(ctx, innerX, roastBoxTop, innerW, roastBoxHeight, 22);
  ctx.fillStyle = '#3A1B4A';
  ctx.fill();

  ctx.fillStyle = '#F28C1B';
  ctx.font = '700 19px "JetBrains Mono", monospace';
  ctx.fillText('THE ROAST 🔥', innerX + 28, roastBoxTop + 44);

  ctx.fillStyle = '#FFF4E2';
  ctx.font = isStory
    ? '600 31px "Hanken Grotesk", sans-serif'
    : '600 27px "Hanken Grotesk", sans-serif';
  let roastTextY = roastBoxTop + 90;
  for (const line of roastLines) {
    ctx.fillText(line, innerX + 28, roastTextY);
    roastTextY += roastLineHeight;
  }

  // Extra editorial section on tall Story format to balance vertical rhythm
  if (isStory) {
    let extraY = roastBoxTop + roastBoxHeight + 54;
    const maxExtraY = cardY + cardH - 110;

    if (extraY + 120 < maxExtraY) {
      ctx.fillStyle = '#1A6B33';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('WHAT WORKS', innerX, extraY);

      extraY += 38;
      ctx.fillStyle = '#0D0F12';
      ctx.font = '500 26px "Hanken Grotesk", sans-serif';
      for (const bullet of result.worksWell.slice(0, 2)) {
        const bLines = wrapLines(ctx, `• ${bullet}`, innerW, 2);
        for (const bl of bLines) {
          if (extraY < maxExtraY) {
            ctx.fillText(bl, innerX, extraY);
            extraY += 36;
          }
        }
        extraY += 10;
      }
    }

    if (extraY + 90 < maxExtraY) {
      extraY += 14;
      ctx.fillStyle = '#B3122A';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('IMPROVED HEADLINE IDEA', innerX, extraY);

      extraY += 42;
      ctx.fillStyle = '#0D0F12';
      ctx.font = '800 34px "Sofia Sans Extra Condensed", "Hanken Grotesk", sans-serif';
      const hookLines = wrapLines(ctx, result.improvedHeadline, innerW, 2);
      for (const hl of hookLines) {
        if (extraY < maxExtraY) {
          ctx.fillText(hl, innerX, extraY);
          extraY += 40;
        }
      }
    }
  }

  // Bottom inside card: Rubric mini-summary
  const miniY = cardY + cardH - 46;
  ctx.fillStyle = '#696F79';
  ctx.font = '600 20px "Hanken Grotesk", sans-serif';
  ctx.fillText(
    result.isTextOnly
      ? 'Creative quality score · Hook, Clarity, Relevance & CTA'
      : 'Creative quality score · Hook, Clarity, Relevance, Visuals & CTA',
    innerX,
    miniY
  );

  // 4. Footer Branding & Referral Callout (no overlap on long URLs)
  const footerStartY = cardY + cardH + 66;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 36px "Sofia Sans Extra Condensed", "Hanken Grotesk", sans-serif';
  ctx.fillText('TRY ROAST UR AD!', pad, footerStartY);

  ctx.fillStyle = '#FFB3C4';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  const jammieTag = 'Made with Jammie · Team MAJORS';
  const jammieWidth = ctx.measureText(jammieTag).width;
  ctx.fillText(jammieTag, width - pad - jammieWidth, footerStartY - 4);

  ctx.fillStyle = '#FFF4E2';
  ctx.font = '500 21px "JetBrains Mono", monospace';
  const displayUrl = referralUrl.replace(/^https?:\/\//, '');
  const urlLines = wrapLines(ctx, displayUrl, width - pad * 2, 1);
  ctx.fillText(urlLines[0] || displayUrl, pad, footerStartY + 42);
}
