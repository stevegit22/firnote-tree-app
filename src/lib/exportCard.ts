import { GiftMessageRecord, GiftRecord, TreeRecord } from '../types/tree';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void {
  const triggerBlobDownload = (blob: Blob) => {
    const file = new File([blob], filename, { type: 'image/png' });
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    // On iOS Safari and Android Chrome, native share lets users tap "Save Image" or share directly
    if (
      typeof nav.share === 'function' &&
      typeof nav.canShare === 'function' &&
      nav.canShare({ files: [file] }) &&
      /iphone|ipad|ipod|android/i.test(navigator.userAgent)
    ) {
      nav
        .share({
          files: [file],
          title: filename.replace(/\.png$/i, ''),
        })
        .catch(() => {
          // User dismissed share sheet; do nothing
        });
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (blob) {
        triggerBlobDownload(blob);
      } else {
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }, 'image/png');
  } else {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

function safeFileName(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'firnote'
  );
}

export function downloadInviteCardPng(tree: TreeRecord, giftCount: number): void {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep winter evergreen gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#071310');
  bg.addColorStop(0.55, '#0F241D');
  bg.addColorStop(1, '#081410');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle falling snow dots
  for (let i = 0; i < 65; i++) {
    const x = ((i * 197 + 41) % width);
    const y = ((i * 313 + 73) % (height - 160));
    const r = 1.5 + (i % 4) * 1.1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(250, 246, 238, ${0.14 + (i % 5) * 0.07})`;
    ctx.fill();
  }

  // Brass double frame
  ctx.strokeStyle = 'rgba(212, 168, 87, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.strokeStyle = 'rgba(212, 168, 87, 0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  // Stylized evergreen tree emblem
  const cx = width / 2;
  const baseY = 670;

  // Soft warm glow behind tree
  const glow = ctx.createRadialGradient(cx, baseY - 220, 10, cx, baseY - 220, 280);
  glow.addColorStop(0, 'rgba(212, 168, 87, 0.22)');
  glow.addColorStop(1, 'rgba(212, 168, 87, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 300, baseY - 520, 600, 600);

  // Tree trunk
  ctx.fillStyle = '#5D3C22';
  ctx.fillRect(cx - 26, baseY - 24, 52, 68);

  // 3 layered boughs
  const tiers = [
    { topY: baseY - 230, halfW: 195, h: 215, color: '#1E4636' },
    { topY: baseY - 345, halfW: 150, h: 175, color: '#24523F' },
    { topY: baseY - 445, halfW: 102, h: 145, color: '#2B604A' },
  ];
  tiers.forEach((tier) => {
    ctx.beginPath();
    ctx.moveTo(cx, tier.topY);
    ctx.lineTo(cx - tier.halfW, tier.topY + tier.h);
    ctx.quadraticCurveTo(cx, tier.topY + tier.h + 26, cx + tier.halfW, tier.topY + tier.h);
    ctx.closePath();
    ctx.fillStyle = tier.color;
    ctx.fill();
  });

  // Fairy lights garland dots
  const lightDots = [
    [-38, -335], [0, -320], [38, -335],
    [-82, -230], [-28, -210], [28, -210], [82, -230],
    [-125, -110], [-62, -90], [0, -82], [62, -90], [125, -110],
  ];
  lightDots.forEach(([dx, dy], idx) => {
    ctx.beginPath();
    ctx.arc(cx + dx, baseY + dy, 7, 0, Math.PI * 2);
    ctx.fillStyle = idx % 3 === 0 ? '#D4A857' : idx % 3 === 1 ? '#FAF6EE' : '#C84B45';
    ctx.fill();
  });

  // Golden topper star
  ctx.save();
  ctx.translate(cx, baseY - 462);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? 30 : 12;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#E5BE70';
  ctx.fill();
  ctx.restore();

  // Mini wrapped gift boxes at base
  const boxes = [
    { x: cx - 120, w: 66, h: 52, color: '#9F2F2E', ribbon: '#D4A857' },
    { x: cx - 32, w: 72, h: 60, color: '#FAF6EE', ribbon: '#9F2F2E' },
    { x: cx + 60, w: 62, h: 48, color: '#264F3E', ribbon: '#D4A857' },
  ];
  boxes.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, baseY + 34 - b.h, b.w, b.h);
    ctx.fillStyle = b.ribbon;
    ctx.fillRect(b.x + b.w / 2 - 5, baseY + 34 - b.h, 10, b.h);
    ctx.fillRect(b.x, baseY + 34 - b.h / 2 - 4, b.w, 8);
  });

  // Brand label
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4A857';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FIRNOTE  ·  VIRTUAL CHRISTMAS TREE', cx, 138);

  // Tree title
  ctx.fillStyle = '#FAF6EE';
  ctx.font = '600 66px Georgia, serif';
  const titleLines = wrapCanvasText(ctx, tree.title, 820).slice(0, 2);
  let textY = 820;
  titleLines.forEach((line) => {
    ctx.fillText(line, cx, textY);
    textY += 78;
  });

  // Greeting / invite subtitle
  ctx.fillStyle = '#D5CCBD';
  ctx.font = '400 30px "Plus Jakarta Sans", sans-serif';
  const inviteLine =
    tree.greeting.trim() ||
    `Leave a wrapped gift & secret note under ${tree.ownerName}'s tree.`;
  const greetLines = wrapCanvasText(ctx, inviteLine, 780).slice(0, 3);
  textY += 18;
  greetLines.forEach((line) => {
    ctx.fillText(line, cx, textY);
    textY += 44;
  });

  // Gift count + CTA footer
  ctx.fillStyle = 'rgba(212, 168, 87, 0.92)';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${giftCount} ${giftCount === 1 ? 'gift' : 'gifts'} waiting under the branches`,
    cx,
    1120
  );

  ctx.fillStyle = '#FAF6EE';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Tap my link to leave a secret holiday note', cx, 1170);

  ctx.fillStyle = 'rgba(201, 193, 178, 0.72)';
  ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Made by Steven with all Love ♥', cx, 1255);

  downloadCanvasPng(canvas, `${safeFileName(tree.title)}-invite-card.png`);
}

export function downloadLetterCardPng(gift: GiftRecord, message: GiftMessageRecord): void {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep evergreen border frame
  ctx.fillStyle = '#0F221C';
  ctx.fillRect(0, 0, width, height);

  // Warm parchment sheet
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(58, 58, width - 116, height - 116);

  ctx.strokeStyle = 'rgba(212, 168, 87, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(84, 84, width - 168, height - 168);

  const cx = width / 2;
  ctx.textAlign = 'center';

  ctx.fillStyle = '#9C7A32';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A KEEPSAKE NOTE FROM FIRNOTE', cx, 176);

  let y = 270;
  if (message.wishWord) {
    ctx.fillStyle = '#241B15';
    ctx.font = '600 50px Georgia, serif';
    const wishLines = wrapCanvasText(ctx, message.wishWord, 780).slice(0, 2);
    wishLines.forEach((line) => {
      ctx.fillText(line, cx, y);
      y += 62;
    });
    y += 28;
  }

  // Ornamental divider
  ctx.strokeStyle = 'rgba(156, 122, 50, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 120, y);
  ctx.lineTo(cx + 120, y);
  ctx.stroke();
  y += 72;

  // Message body
  ctx.textAlign = 'left';
  ctx.fillStyle = '#342820';
  ctx.font = '400 32px Georgia, serif';
  const bodyLines = wrapCanvasText(ctx, message.message, 780).slice(0, 14);
  bodyLines.forEach((line) => {
    ctx.fillText(line, 150, y);
    y += 50;
  });

  // Signature
  ctx.textAlign = 'right';
  ctx.fillStyle = '#5B483A';
  ctx.font = 'italic 36px Georgia, serif';
  ctx.fillText(`— ${message.senderName}`, width - 150, Math.min(1150, Math.max(y + 50, 1080)));

  if (gift.createdAtLabel) {
    ctx.fillStyle = '#8C7B6B';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(gift.createdAtLabel, width - 150, Math.min(1195, Math.max(y + 94, 1125)));
  }

  downloadCanvasPng(canvas, `letter-from-${safeFileName(message.senderName)}.png`);
}

export function downloadAllLettersTxt(
  treeTitle: string,
  gifts: GiftRecord[],
  messages: Record<string, GiftMessageRecord>
): void {
  const header = `${treeTitle} — Keepsake Letters\nExported from Firnote on ${new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })}\n${'='.repeat(48)}\n\n`;

  const body = gifts
    .map((gift, index) => {
      const msg = messages[gift.id];
      const titleLine = msg?.wishWord ? `Title: ${msg.wishWord}\n` : '';
      const dateLine = gift.createdAtLabel ? `Date: ${gift.createdAtLabel}\n` : '';
      const noteText = msg?.message || '(Unopened or unreadable note)';
      return `Gift #${index + 1} — From ${msg?.senderName || gift.senderLabel}\n${titleLine}${dateLine}\n${noteText}\n\n${'-'.repeat(48)}\n\n`;
    })
    .join('');

  const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFileName(treeTitle)}-keepsake-letters.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
