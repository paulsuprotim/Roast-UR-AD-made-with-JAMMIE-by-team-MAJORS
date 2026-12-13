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

  // 1. Dark Studio Background
  ctx.fillStyle = '#120E0E';
  ctx.fillRect(0, 0, width, height);

  // Warm subtle glow accents
  const grad1 = ctx.createRadialGradient(
    width * 0.85,
    height * 0.12,
    20,
    width * 0.85,
    height * 0.12,
    width * 0.55
  );
  grad1.addColorStop(0, 'rgba(255, 77, 77, 0.22)');
  grad1.addColorStop(1, 'rgba(18, 14, 14, 0)');
  ctx.fillStyle = grad1;
  ctx.fillRect(0, 0, width, height);

  const grad2 = ctx.createRadialGradient(
    width * 0.15,
    height * 0.88,
    20,
    width * 0.15,
    height * 0.88,
    width * 0.5
  );
  grad2.addColorStop(0, 'rgba(255, 107, 44, 0.18)');
  grad2.addColorStop(1, 'rgba(18, 14, 14, 0)');
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, width, height);

  // 2. Top Brand Row
  let cursorY = isStory ? 110 : 82;
  ctx.fillStyle = '#FBF6EE';
  ctx.font = '800 42px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ROAST UR AD', pad, cursorY);

  ctx.fillStyle = '#FF6B2C';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  const badgeText = 'ROAST REPORT';
  const badgeWidth = ctx.measureText(badgeText).width;
  ctx.fillText(badgeText, width - pad - badgeWidth, cursorY - 4);

  cursorY += isStory ? 60 : 44;

  // 3. Warm Cream Main Roast Card
  const cardX = pad;
  const cardY = cursorY;
  const cardW = width - pad * 2;
  const footerHeight = isStory ? 230 : 180;
  const cardH = height - cardY - footerHeight - 36;

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = '#FBF6EE';
  ctx.fill();

  const innerPad = 56;
  const innerX = cardX + innerPad;
  const innerW = cardW - innerPad * 2;
  let innerY = cardY + innerPad + 10;

  // Score Display
  ctx.fillStyle = '#73655E';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CREATIVE SCORE', innerX, innerY);

  innerY += isStory ? 116 : 96;
  ctx.fillStyle = '#E63946';
  ctx.font = '800 112px "Bricolage Grotesque", sans-serif';
  const scoreStr = result.overallScore.toFixed(1);
  ctx.fillText(scoreStr, innerX, innerY);
  const scoreWidth = ctx.measureText(scoreStr).width;

  ctx.fillStyle = '#4A3F3A';
  ctx.font = '700 44px "Bricolage Grotesque", sans-serif';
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
  innerY += 38;
  ctx.strokeStyle = 'rgba(22, 18, 18, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(innerX, innerY);
  ctx.lineTo(innerX + innerW, innerY);
  ctx.stroke();

  // Verdict
  innerY += 52;
  ctx.fillStyle = '#FF6B2C';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THE VERDICT', innerX, innerY);

  innerY += 46;
  ctx.fillStyle = '#161212';
  ctx.font = isStory
    ? '700 40px "Bricolage Grotesque", sans-serif'
    : '700 34px "Bricolage Grotesque", sans-serif';
  const verdictLines = wrapLines(ctx, result.verdict, innerW, isStory ? 5 : 3);
  for (const line of verdictLines) {
    ctx.fillText(line, innerX, innerY);
    innerY += isStory ? 50 : 42;
  }

  // The Roast Block
  innerY += isStory ? 38 : 20;
  const roastBoxTop = innerY;
  ctx.font = isStory
    ? '600 34px "Plus Jakarta Sans", sans-serif'
    : '600 29px "Plus Jakarta Sans", sans-serif';
  const roastLines = wrapLines(
    ctx,
    `"${result.roastLine}"`,
    innerW - 56,
    isStory ? 6 : 4
  );
  const roastLineHeight = isStory ? 46 : 40;
  const roastBoxHeight = 68 + roastLines.length * roastLineHeight + 28;

  drawRoundedRect(ctx, innerX, roastBoxTop, innerW, roastBoxHeight, 24);
  ctx.fillStyle = '#161212';
  ctx.fill();

  ctx.fillStyle = '#FF6B2C';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THE ROAST 🔥', innerX + 28, roastBoxTop + 44);

  ctx.fillStyle = '#FBF6EE';
  ctx.font = isStory
    ? '600 32px "Plus Jakarta Sans", sans-serif'
    : '600 28px "Plus Jakarta Sans", sans-serif';
  let roastTextY = roastBoxTop + 92;
  for (const line of roastLines) {
    ctx.fillText(line, innerX + 28, roastTextY);
    roastTextY += roastLineHeight;
  }

  // Extra editorial section on tall Story format to balance vertical rhythm
  if (isStory) {
    let extraY = roastBoxTop + roastBoxHeight + 54;
    const maxExtraY = cardY + cardH - 110;

    if (extraY + 120 < maxExtraY) {
      ctx.fillStyle = '#15803D';
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('WHAT WORKS', innerX, extraY);

      extraY += 38;
      ctx.fillStyle = '#161212';
      ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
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
      ctx.fillStyle = '#E63946';
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('IMPROVED HEADLINE IDEA', innerX, extraY);

      extraY += 40;
      ctx.fillStyle = '#161212';
      ctx.font = '700 29px "Bricolage Grotesque", sans-serif';
      const hookLines = wrapLines(ctx, result.improvedHeadline, innerW, 2);
      for (const hl of hookLines) {
        if (extraY < maxExtraY) {
          ctx.fillText(hl, innerX, extraY);
          extraY += 38;
        }
      }
    }
  }

  // Bottom inside card: Rubric mini-summary
  const miniY = cardY + cardH - 48;
  ctx.fillStyle = '#73655E';
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    result.isTextOnly
      ? 'Creative quality score · Hook, Clarity, Relevance & CTA'
      : 'Creative quality score · Hook, Clarity, Relevance, Visuals & CTA',
    innerX,
    miniY
  );

  // 4. Footer Branding & Referral Callout (no overlap on long URLs)
  const footerStartY = cardY + cardH + 64;
  ctx.fillStyle = '#FBF6EE';
  ctx.font = '700 32px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Try Roast UR AD!', pad, footerStartY);

  ctx.fillStyle = '#FF6B2C';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  const jammieTag = 'Made with Jammie · Team MAJORS';
  const jammieWidth = ctx.measureText(jammieTag).width;
  ctx.fillText(jammieTag, width - pad - jammieWidth, footerStartY - 2);

  ctx.fillStyle = '#D6C9BE';
  ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
  const displayUrl = referralUrl.replace(/^https?:\/\//, '');
  const urlLines = wrapLines(ctx, displayUrl, width - pad * 2, 1);
  ctx.fillText(urlLines[0] || displayUrl, pad, footerStartY + 44);
}
