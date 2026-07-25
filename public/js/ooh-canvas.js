/**
 * HTML5 Canvas 9:16 OOH Billboard Renderer
 * Renders high-quality 1080x1920 vertical story image with realistic urban billboard scene
 */
class OOHBillboardRenderer {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    // Set 9:16 native canvas resolution (1080 x 1920)
    this.width = 1080;
    this.height = 1920;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  render(messageText, email = '') {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Render Night City Skyline Background
    this.drawSkylineBackground(ctx, w, h);

    // 2. Render Outdoor Lighting & Atmospheric Flares
    this.drawAtmosphericLighting(ctx, w, h);

    // 3. Render Billboard Structure & Steel Poles
    this.drawBillboardStructure(ctx, w, h);

    // 4. Render Billboard LED Display Screen
    const screenRect = { x: 90, y: 380, width: 900, height: 1050 };
    this.drawLEDScreen(ctx, screenRect);

    // 5. Render Glowing Dynamic User Message
    const textToDisplay = messageText && messageText.trim().length > 0 
      ? messageText.trim() 
      : 'Lời nhắn của bạn sẽ xuất hiện rực rỡ tại đây!';
    this.drawMessageText(ctx, screenRect, textToDisplay);

    // 6. Render Screen Headers & Watermark Stamps
    this.drawScreenOverlay(ctx, screenRect);

    // 7. Render Footer Branding
    this.drawFooterBranding(ctx, w, h);

    return this.canvas.toDataURL('image/png');
  }

  drawSkylineBackground(ctx, w, h) {
    // Deep nocturnal gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#040714');
    skyGrad.addColorStop(0.5, '#0a1026');
    skyGrad.addColorStop(0.85, '#161b36');
    skyGrad.addColorStop(1, '#050711');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Distant City Buildings Silhouette
    ctx.fillStyle = 'rgba(10, 15, 30, 0.95)';
    const buildingWidths = [120, 90, 150, 110, 160, 80, 140, 180, 100];
    let currentX = 0;
    for (let i = 0; i < buildingWidths.length; i++) {
      const bWidth = buildingWidths[i];
      const bHeight = 450 + Math.sin(i * 1.5) * 120 + (i % 3) * 60;
      ctx.fillRect(currentX, h - bHeight, bWidth, bHeight);

      // Building Windows (Glow dots)
      ctx.fillStyle = (i % 2 === 0) ? '#00F2FE' : '#FF007F';
      ctx.globalAlpha = 0.15;
      for (let wy = h - bHeight + 40; wy < h - 100; wy += 35) {
        for (let wx = currentX + 15; wx < currentX + bWidth - 15; wx += 25) {
          if (Math.random() > 0.4) {
            ctx.fillRect(wx, wy, 8, 12);
          }
        }
      }
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = 'rgba(10, 15, 30, 0.95)';
      currentX += bWidth + 5;
    }
  }

  drawAtmosphericLighting(ctx, w, h) {
    // Cyan Ambient Spotlight from bottom
    const spotlight = ctx.createRadialGradient(w / 2, 900, 100, w / 2, 900, 800);
    spotlight.addColorStop(0, 'rgba(0, 242, 254, 0.22)');
    spotlight.addColorStop(0.5, 'rgba(157, 78, 221, 0.12)');
    spotlight.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spotlight;
    ctx.fillRect(0, 0, w, h);
  }

  drawBillboardStructure(ctx, w, h) {
    // Supporting Metal Beams & Frame Shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 40;

    // Outer Billboard Metallic Bezel
    const bezelGrad = ctx.createLinearGradient(70, 360, 990, 1450);
    bezelGrad.addColorStop(0, '#2a344d');
    bezelGrad.addColorStop(0.5, '#121829');
    bezelGrad.addColorStop(1, '#3d4b6e');

    ctx.fillStyle = bezelGrad;
    this.roundRect(ctx, 70, 360, 940, 1090, 28, true, false);

    // Neon Glow Strip around Billboard Frame
    ctx.shadowColor = '#00F2FE';
    ctx.shadowBlur = 25;
    ctx.strokeStyle = '#00F2FE';
    ctx.lineWidth = 4;
    this.roundRect(ctx, 75, 365, 930, 1080, 24, false, true);

    ctx.restore();
  }

  drawLEDScreen(ctx, rect) {
    ctx.save();
    // Dark LED Panel Base
    const screenGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.height);
    screenGrad.addColorStop(0, '#060a17');
    screenGrad.addColorStop(0.5, '#0d152b');
    screenGrad.addColorStop(1, '#050814');

    ctx.fillStyle = screenGrad;
    this.roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 16, true, false);

    // LED Pixel Grid Texture
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.04)';
    ctx.lineWidth = 1;
    for (let y = rect.y; y < rect.y + rect.height; y += 12) {
      ctx.beginPath();
      ctx.moveTo(rect.x, y);
      ctx.lineTo(rect.x + rect.width, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawMessageText(ctx, rect, text) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Auto font sizing based on message length
    let fontSize = 72;
    if (text.length > 40) fontSize = 58;
    if (text.length > 80) fontSize = 46;
    if (text.length > 130) fontSize = 38;

    ctx.font = `800 ${fontSize}px 'Montserrat', sans-serif`;

    const centerX = rect.x + rect.width / 2;
    const centerY = rect.y + rect.height / 2 + 10;
    const maxTextWidth = rect.width - 160;

    // Wrap text into lines
    const lines = this.getWrappedLines(ctx, text, maxTextWidth);
    const lineHeight = fontSize * 1.35;
    const startY = centerY - ((lines.length - 1) * lineHeight) / 2;

    // Render Neon Glow Layers
    lines.forEach((line, index) => {
      const lineY = startY + index * lineHeight;

      // Layer 1: Pink/Purple Outer Glow
      ctx.shadowColor = '#FF007F';
      ctx.shadowBlur = 35;
      ctx.fillStyle = '#FF007F';
      ctx.fillText(line, centerX, lineY);

      // Layer 2: Cyan Middle Glow
      ctx.shadowColor = '#00F2FE';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#00F2FE';
      ctx.fillText(line, centerX, lineY);

      // Layer 3: Pure Crisp White Center Text
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(line, centerX, lineY);
    });

    ctx.restore();
  }

  drawScreenOverlay(ctx, rect) {
    ctx.save();

    // Top Live Badge
    const badgeX = rect.x + 50;
    const badgeY = rect.y + 45;

    ctx.fillStyle = 'rgba(255, 0, 127, 0.2)';
    ctx.strokeStyle = '#FF007F';
    ctx.lineWidth = 2;
    this.roundRect(ctx, badgeX, badgeY, 140, 42, 10, true, true);

    // Red Dot
    ctx.fillStyle = '#FF007F';
    ctx.shadowColor = '#FF007F';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(badgeX + 22, badgeY + 21, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "800 18px 'Outfit', sans-serif";
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
    ctx.fillText('LIVE OOH', badgeX + 38, badgeY + 27);

    // Top Right Location / Time Header
    ctx.textAlign = 'right';
    ctx.font = "600 18px 'Outfit', sans-serif";
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN') + ' • SÀI GÒN CITY';
    ctx.fillText(dateStr, rect.x + rect.width - 50, badgeY + 26);

    // Bottom Screen Quote Decoration
    ctx.textAlign = 'center';
    ctx.font = "700 20px 'Outfit', sans-serif";
    ctx.fillStyle = 'rgba(0, 242, 254, 0.8)';
    ctx.fillText('✦ CITY BROADCAST SYSTEM ✦', rect.x + rect.width / 2, rect.y + rect.height - 45);

    ctx.restore();
  }

  drawFooterBranding(ctx, w, h) {
    ctx.save();
    ctx.textAlign = 'center';

    // 9:16 Story Watermark Banner
    ctx.font = "800 24px 'Outfit', sans-serif";
    ctx.fillStyle = '#00F2FE';
    ctx.shadowColor = '#00F2FE';
    ctx.shadowBlur = 15;
    ctx.fillText('INSTAGRAM & FACEBOOK STORY • 9:16', w / 2, h - 140);

    ctx.font = "400 18px 'Outfit', sans-serif";
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.shadowBlur = 0;
    ctx.fillText('Tạo bởi OOH Live Broadcast Center', w / 2, h - 105);

    ctx.restore();
  }

  getWrappedLines(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0] || '';

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines;
  }

  roundRect(ctx, x, y, width, height, radius, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }
}
