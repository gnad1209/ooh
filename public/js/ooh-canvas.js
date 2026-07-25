/**
 * HTML5 Canvas 9:16 OOH Billboard Renderer
 * Supports customizable themes, custom uploaded background images, custom text color, and custom fonts.
 */
class OOHBillboardRenderer {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    // Native 9:16 resolution (1080 x 1920)
    this.width = 1080;
    this.height = 1920;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.currentTheme = 'cyberpunk'; // 'cyberpunk', 'timessquare', 'metro', 'hologram', 'custom'
    this.customBgImage = null;
    this.textColor = '#FFFFFF';
    this.textFont = 'Montserrat';
  }

  setTheme(themeName) {
    this.currentTheme = themeName;
  }

  setCustomImage(imgElement) {
    this.customBgImage = imgElement;
    this.currentTheme = 'custom';
  }

  setTextColor(colorHex) {
    this.textColor = colorHex;
  }

  setTextFont(fontFamily) {
    this.textFont = fontFamily;
  }

  render(messageText, email = '') {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Fill solid opaque background to prevent 32-bit alpha channel issues on Windows Photos App
    ctx.fillStyle = '#070913';
    ctx.fillRect(0, 0, w, h);

    const isCustom = this.currentTheme === 'custom' && this.customBgImage;

    // 1. Render Background (Custom Image or Preset City Skyline)
    if (isCustom) {
      this.drawCustomBackground(ctx, w, h);
    } else {
      this.drawPresetBackground(ctx, w, h);
      this.drawAtmosphericLighting(ctx, w, h);
      this.drawBillboardStructure(ctx, w, h);
    }

    // 2. Define Screen / Text Rect Area
    const screenRect = isCustom 
      ? { x: 80, y: 300, width: 920, height: 1320 }
      : { x: 90, y: 380, width: 900, height: 1050 };

    if (!isCustom) {
      this.drawLEDScreen(ctx, screenRect);
    } else {
      // Gentle subtle gradient vignette behind text for custom photo readability
      this.drawCustomTextBackdrop(ctx, screenRect);
    }

    // 3. Render Glowing Dynamic User Message
    const textToDisplay = messageText && messageText.trim().length > 0 
      ? messageText.trim() 
      : 'Lời nhắn của bạn sẽ xuất hiện rực rỡ tại đây!';
    this.drawMessageText(ctx, screenRect, textToDisplay, isCustom);

    // 4. Render Overlay Headers & Footer Branding
    this.drawScreenOverlay(ctx, screenRect, isCustom);
    this.drawFooterBranding(ctx, w, h, isCustom);

    return this.canvas.toDataURL('image/jpeg', 0.95);
  }

  drawCustomBackground(ctx, w, h) {
    const img = this.customBgImage;
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let renderW = w;
    let renderH = h;
    let offsetX = 0;
    let offsetY = 0;

    if (imgRatio > canvasRatio) {
      renderW = h * imgRatio;
      offsetX = (w - renderW) / 2;
    } else {
      renderH = w / imgRatio;
      offsetY = (h - renderH) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, renderW, renderH);

    // Soft dark gradient overlay at top and bottom to ensure text and headers pop
    const topGrad = ctx.createLinearGradient(0, 0, 0, 350);
    topGrad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
    topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, 350);

    const btmGrad = ctx.createLinearGradient(0, h - 350, 0, h);
    btmGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    btmGrad.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
    ctx.fillStyle = btmGrad;
    ctx.fillRect(0, h - 350, w, 350);
  }

  drawCustomTextBackdrop(ctx, rect) {
    ctx.save();
    // Glassmorphism soft dark backdrop with blur feel
    const bgGrad = ctx.createRadialGradient(
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
      50,
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
      rect.width / 1.5
    );
    bgGrad.addColorStop(0, 'rgba(10, 15, 30, 0.55)');
    bgGrad.addColorStop(0.7, 'rgba(10, 15, 30, 0.35)');
    bgGrad.addColorStop(1, 'rgba(10, 15, 30, 0)');

    ctx.fillStyle = bgGrad;
    this.roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 24, true, false);
    ctx.restore();
  }

  drawPresetBackground(ctx, w, h) {
    const theme = this.currentTheme;

    if (theme === 'timessquare') {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#1a092b');
      skyGrad.addColorStop(0.5, '#2b0c3d');
      skyGrad.addColorStop(1, '#0c0414');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      this.drawBuildingSilhouettes(ctx, w, h, ['#FFD700', '#FF007F', '#FF4500']);
    } else if (theme === 'metro') {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#051923');
      skyGrad.addColorStop(0.5, '#003554');
      skyGrad.addColorStop(1, '#00101c');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      this.drawBuildingSilhouettes(ctx, w, h, ['#00F2FE', '#4CC9F0', '#4895EF']);
    } else if (theme === 'hologram') {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#021814');
      skyGrad.addColorStop(0.5, '#052e25');
      skyGrad.addColorStop(1, '#010d0a');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      this.drawBuildingSilhouettes(ctx, w, h, ['#00FF87', '#60EFFE', '#00F2FE']);
    } else {
      // Default Cyberpunk
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#040714');
      skyGrad.addColorStop(0.5, '#0a1026');
      skyGrad.addColorStop(0.85, '#161b36');
      skyGrad.addColorStop(1, '#050711');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      this.drawBuildingSilhouettes(ctx, w, h, ['#00F2FE', '#FF007F', '#9D4EDD']);
    }
  }

  drawBuildingSilhouettes(ctx, w, h, colors) {
    ctx.fillStyle = 'rgba(10, 15, 30, 0.95)';
    const buildingWidths = [120, 90, 150, 110, 160, 80, 140, 180, 100];
    let currentX = 0;
    for (let i = 0; i < buildingWidths.length; i++) {
      const bWidth = buildingWidths[i];
      const bHeight = 450 + Math.sin(i * 1.5) * 120 + (i % 3) * 60;
      ctx.fillRect(currentX, h - bHeight, bWidth, bHeight);

      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.18;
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
    let mainGlowColor = 'rgba(0, 242, 254, 0.22)';
    let secGlowColor = 'rgba(157, 78, 221, 0.12)';

    if (this.currentTheme === 'timessquare') {
      mainGlowColor = 'rgba(255, 0, 127, 0.25)';
      secGlowColor = 'rgba(255, 215, 0, 0.15)';
    } else if (this.currentTheme === 'metro') {
      mainGlowColor = 'rgba(0, 180, 216, 0.25)';
      secGlowColor = 'rgba(72, 149, 239, 0.15)';
    } else if (this.currentTheme === 'hologram') {
      mainGlowColor = 'rgba(0, 255, 135, 0.25)';
      secGlowColor = 'rgba(0, 242, 254, 0.15)';
    }

    const spotlight = ctx.createRadialGradient(w / 2, 900, 100, w / 2, 900, 800);
    spotlight.addColorStop(0, mainGlowColor);
    spotlight.addColorStop(0.5, secGlowColor);
    spotlight.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spotlight;
    ctx.fillRect(0, 0, w, h);
  }

  drawBillboardStructure(ctx, w, h) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 40;

    const bezelGrad = ctx.createLinearGradient(70, 360, 990, 1450);
    bezelGrad.addColorStop(0, '#2a344d');
    bezelGrad.addColorStop(0.5, '#121829');
    bezelGrad.addColorStop(1, '#3d4b6e');

    ctx.fillStyle = bezelGrad;
    this.roundRect(ctx, 70, 360, 940, 1090, 28, true, false);

    let strokeColor = '#00F2FE';
    if (this.currentTheme === 'timessquare') strokeColor = '#FF007F';
    if (this.currentTheme === 'hologram') strokeColor = '#00FF87';

    ctx.shadowColor = strokeColor;
    ctx.shadowBlur = 25;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 4;
    this.roundRect(ctx, 75, 365, 930, 1080, 24, false, true);

    ctx.restore();
  }

  drawLEDScreen(ctx, rect) {
    ctx.save();
    const screenGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.height);
    screenGrad.addColorStop(0, '#060a17');
    screenGrad.addColorStop(0.5, '#0d152b');
    screenGrad.addColorStop(1, '#050814');

    ctx.fillStyle = screenGrad;
    this.roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 16, true, false);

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

  drawMessageText(ctx, rect, text, isCustom = false) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const selectedFont = this.textFont || 'Montserrat';
    const mainColor = this.textColor || '#FFFFFF';

    let fontSize = 72;
    if (selectedFont === 'Dancing Script' || selectedFont === 'Pacifico') {
      fontSize = 86; // Script fonts render slightly smaller
    }
    if (text.length > 40) fontSize = Math.floor(fontSize * 0.82);
    if (text.length > 80) fontSize = Math.floor(fontSize * 0.68);
    if (text.length > 130) fontSize = Math.floor(fontSize * 0.54);

    const isScript = selectedFont === 'Dancing Script' || selectedFont === 'Pacifico';
    ctx.font = `${isScript ? '700' : '800'} ${fontSize}px '${selectedFont}', sans-serif`;

    const centerX = rect.x + rect.width / 2;
    const centerY = rect.y + rect.height / 2 + 10;
    const maxTextWidth = rect.width - 140;

    const lines = this.getWrappedLines(ctx, text, maxTextWidth);
    const lineHeight = fontSize * 1.35;
    const startY = centerY - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, index) => {
      const lineY = startY + index * lineHeight;

      if (isCustom) {
        // Dark outline shadow for maximum contrast over custom photo
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 20;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 8;
        ctx.strokeText(line, centerX, lineY);

        // Core chosen color
        ctx.fillStyle = mainColor;
        ctx.shadowColor = mainColor;
        ctx.shadowBlur = 10;
        ctx.fillText(line, centerX, lineY);
      } else {
        // Neon Glow for Preset Themes
        let outerGlow = '#FF007F';
        let middleGlow = '#00F2FE';

        if (this.currentTheme === 'timessquare') {
          outerGlow = '#FFD700';
          middleGlow = '#FF007F';
        } else if (this.currentTheme === 'hologram') {
          outerGlow = '#00FF87';
          middleGlow = '#00F2FE';
        }

        ctx.shadowColor = outerGlow;
        ctx.shadowBlur = 35;
        ctx.fillStyle = outerGlow;
        ctx.fillText(line, centerX, lineY);

        ctx.shadowColor = middleGlow;
        ctx.shadowBlur = 18;
        ctx.fillStyle = middleGlow;
        ctx.fillText(line, centerX, lineY);

        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 8;
        ctx.fillStyle = mainColor;
        ctx.fillText(line, centerX, lineY);
      }
    });

    ctx.restore();
  }

  drawScreenOverlay(ctx, rect, isCustom = false) {
    ctx.save();

    const badgeX = rect.x + (isCustom ? 20 : 50);
    const badgeY = rect.y + (isCustom ? 20 : 45);

    ctx.fillStyle = 'rgba(255, 0, 127, 0.2)';
    ctx.strokeStyle = '#FF007F';
    ctx.lineWidth = 2;
    this.roundRect(ctx, badgeX, badgeY, 140, 42, 10, true, true);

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

    ctx.textAlign = 'right';
    ctx.font = "600 18px 'Outfit', sans-serif";
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN') + ' • SÀI GÒN CITY';
    ctx.fillText(dateStr, rect.x + rect.width - (isCustom ? 20 : 50), badgeY + 26);

    if (!isCustom) {
      ctx.textAlign = 'center';
      ctx.font = "700 20px 'Outfit', sans-serif";
      ctx.fillStyle = 'rgba(0, 242, 254, 0.8)';
      ctx.fillText('✦ CITY BROADCAST SYSTEM ✦', rect.x + rect.width / 2, rect.y + rect.height - 45);
    }

    ctx.restore();
  }

  drawFooterBranding(ctx, w, h, isCustom = false) {
    ctx.save();
    ctx.textAlign = 'center';

    ctx.font = "800 24px 'Outfit', sans-serif";
    ctx.fillStyle = '#00F2FE';
    ctx.shadowColor = '#00F2FE';
    ctx.shadowBlur = 15;
    ctx.fillText('INSTAGRAM & FACEBOOK STORY • 9:16', w / 2, h - 140);

    ctx.font = "400 18px 'Outfit', sans-serif";
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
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
