document.addEventListener('DOMContentLoaded', () => {
  const canvasElement = document.getElementById('oohCanvas');
  const messageInput = document.getElementById('messageInput');
  const emailInput = document.getElementById('emailInput');
  const charCounter = document.getElementById('charCounter');
  const oohForm = document.getElementById('oohForm');
  const submitBtn = document.getElementById('submitBtn');
  
  // Modal Elements
  const shareModal = document.getElementById('shareModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalPreviewImg = document.getElementById('modalPreviewImg');
  const btnShareIg = document.getElementById('btnShareIg');
  const btnShareFb = document.getElementById('btnShareFb');
  const btnDownload = document.getElementById('btnDownload');
  const btnCopyLink = document.getElementById('btnCopyLink');
  
  // Toast Element
  const toast = document.getElementById('toast');

  let renderer = null;
  let currentSubmissionData = null;

  if (canvasElement) {
    renderer = new OOHBillboardRenderer(canvasElement);
    // Initial Render
    renderer.render(messageInput.value, emailInput.value);
  }

  // 1. Real-time Live Preview on keystroke
  if (messageInput) {
    messageInput.addEventListener('input', () => {
      const len = messageInput.value.length;
      charCounter.textContent = `${len}/200`;
      if (renderer) {
        renderer.render(messageInput.value, emailInput.value);
      }
    });
  }

  // AI Quotes Collection by Topic
  const aiQuotes = {
    love: [
      "Chào em, giữa hàng triệu ánh đèn Sài Gòn, anh chỉ nhìn thấy mình em ✨❤️",
      "Yêu thương không cần cất lời, hãy để biển OOH thay anh nói lời yêu em 💖",
      "Gửi người anh yêu: Cảm ơn em đã xuất hiện và làm thế giới của anh rực rỡ! 🌹",
      "Hôm nay Sài Gòn đẹp lắm, nhưng vẫn không đẹp bằng nụ cười của em 🥰"
    ],
    motivation: [
      "Hành trình vạn dặm bắt đầu từ một bước chân. Bạn nhất định sẽ làm được! 🔥🌟",
      "Đừng bao giờ từ bỏ ước mơ. Tương lai rực rỡ đang chờ đón bạn phía trước! 🚀✨",
      "Thất bại chỉ là bước đệm. Hãy tự tin tỏa sáng như ngọn đèn trên biển OOH phố! 💎",
      "Mỗi ngày mới là một cơ hội để bạn trở thành phiên bản tốt hơn của chính mình! 💪"
    ],
    birthday: [
      "Chúc mừng sinh nhật! Chúc bạn tuổi mới luôn rực rỡ, hạnh phúc và thành công! 🎉🎂",
      "Happy Birthday! Hãy tỏa sáng rực rỡ như biển quảng cáo OOH đêm nay nhé! 🥳✨",
      "Thêm một tuổi mới, thêm nhiều trải nghiệm tuyệt vời và yêu thương trọn vẹn! 💖🎈",
      "Tuổi mới bứt phá! Chúc mọi ước mơ của bạn sớm trở thành hiện thực! 🌟🎁"
    ],
    funny: [
      "Sài Gòn có 12 triệu người, nhưng chỉ có tôi là đẹp trai/gái nhất biển này! 😎✨",
      "Đứng ở đây đợi người yêu lý tưởng... Ai rảnh ghé qua bế về giùm với! 🤣❤️",
      "Tiền thì tôi không có, nhưng độ rực rỡ trên biển OOH thì tôi dư thừa! 💸✨",
      "Chào cả nhà yêu! Đi làm vất vả quá thì ghé ngắm lời nhắn rực rỡ của em nhé! 🤪🌸"
    ]
  };

  // AI Prompt Chips Event Listeners
  document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.topic;
      let quote = '';
      if (topic && aiQuotes[topic]) {
        const list = aiQuotes[topic];
        quote = list[Math.floor(Math.random() * list.length)];
      } else {
        // AI Random Magic
        const allKeys = Object.keys(aiQuotes);
        const randomKey = allKeys[Math.floor(Math.random() * allKeys.length)];
        const list = aiQuotes[randomKey];
        quote = list[Math.floor(Math.random() * list.length)];
      }

      messageInput.value = quote;
      charCounter.textContent = `${quote.length}/200`;
      if (renderer) {
        renderer.render(messageInput.value, emailInput.value);
      }
      showToast('✨ AI đã tạo lời nhắn mới cho bạn!');
    });
  });

  // OOH Theme Selector Event Listeners
  const themeBtns = document.querySelectorAll('.theme-btn:not(.upload-btn)');
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const theme = btn.dataset.theme;
      if (renderer) {
        renderer.setTheme(theme);
        renderer.render(messageInput.value, emailInput.value);
      }
      showToast(`✨ Đã đổi sang mẫu biển OOH: ${btn.textContent.trim()}`);
    });
  });

  // Custom Background Upload Handler
  const btnUploadBg = document.getElementById('btnUploadBg');
  const customBgInput = document.getElementById('customBgInput');

  if (btnUploadBg && customBgInput) {
    btnUploadBg.addEventListener('click', () => {
      customBgInput.click();
    });

    customBgInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        showToast('⚠️ Vui lòng chọn định dạng file ảnh (JPG, PNG...)');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          if (renderer) {
            themeBtns.forEach(b => b.classList.remove('active'));
            btnUploadBg.classList.add('active');
            renderer.setCustomImage(img);
            renderer.render(messageInput.value, emailInput.value);
          }
          showToast('📸 Đã áp dụng ảnh phông nền tùy chỉnh thành công!');
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Font Selector Listener
  const fontSelect = document.getElementById('fontSelect');
  if (fontSelect) {
    fontSelect.addEventListener('change', (e) => {
      const font = e.target.value;
      if (renderer) {
        renderer.setTextFont(font);
        renderer.render(messageInput.value, emailInput.value);
      }
      showToast(`🔤 Đã đổi sang phông chữ: ${font}`);
    });
  }

  // Color Swatches & Color Picker Listeners
  const colorSwatches = document.querySelectorAll('.color-swatch');
  const customColorPicker = document.getElementById('customColorPicker');

  colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      colorSwatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      const color = swatch.dataset.color;
      if (customColorPicker) customColorPicker.value = color;
      if (renderer) {
        renderer.setTextColor(color);
        renderer.render(messageInput.value, emailInput.value);
      }
      showToast(`🎨 Đã chọn màu chữ mới!`);
    });
  });

  if (customColorPicker) {
    customColorPicker.addEventListener('input', (e) => {
      const color = e.target.value;
      colorSwatches.forEach(s => s.classList.remove('active'));
      if (renderer) {
        renderer.setTextColor(color);
        renderer.render(messageInput.value, emailInput.value);
      }
    });
  }

  // 2. Form Submission via AJAX
  if (oohForm) {
    oohForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      if (!email || !message) {
        showToast('⚠️ Vui lòng điền đầy đủ Email và Lời nhắn');
        return;
      }

      // Validate strict email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showToast('⚠️ Email không hợp lệ. Vui lòng kiểm tra lại! (vd: name@example.com)');
        emailInput.focus();
        return;
      }

      // Prepare lightweight metadata payload (~0.5KB) instead of sending heavy image Base64 (~2MB)
      const theme = renderer ? renderer.currentTheme : 'cyberpunk';
      const textColor = renderer ? renderer.textColor : '#FFFFFF';
      const textFont = renderer ? renderer.textFont : 'Montserrat';
      let customBgBase64 = null;
      if (theme === 'custom' && renderer && renderer.customBgImage) {
        customBgBase64 = renderer.customBgImage.src;
      }

      // Render local preview on canvas for instant modal feedback
      const localPreviewJpg = renderer ? renderer.render(message, email) : '';

      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>⏳ Đang đưa lời nhắn lên biển OOH...</span>`;

      try {
        const response = await fetch('/api/submissions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            message,
            theme,
            textColor,
            textFont,
            customBgBase64,
          }),
        });

        const result = await response.json();

        if (result.success) {
          currentSubmissionData = result.data;
          // Set preview image in modal from instant local render
          if (modalPreviewImg) {
            modalPreviewImg.src = localPreviewJpg;
          }

          // Show Modal
          shareModal.classList.add('active');
          showToast('🎉 Đã chiếu lời nhắn lên biển OOH thành công!');
        } else {
          showToast(`❌ Lỗi: ${result.message || 'Không thể lưu lời nhắn'}`);
        }
      } catch (err) {
        console.error('Submission error:', err);
        showToast('❌ Đã xảy ra lỗi kết nối. Vui lòng thử lại!');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>⚡ Đưa Lời Nhắn Lên Biển OOH 9:16</span>`;
      }
    });
  }

  // 3. Modal Close Action
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      shareModal.classList.remove('active');
    });
  }

  // Canvas Blob file downloader (Exports 24-bit Opaque JPEG for 100% Windows Photos App compatibility)
  function downloadCanvasDirectly(canvas, filename) {
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        showToast('⚠️ Không thể xuất file ảnh. Vui lòng thử lại!');
        return;
      }
      const link = document.createElement('a');
      link.download = filename || `OOH_Story_9x16_${Date.now()}.jpg`;
      link.href = URL.createObjectURL(blob);
      document.body.appendChild(link);
      link.click();
      
      setTimeout(() => {
        if (document.body.contains(link)) document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
      }, 3000);
    }, 'image/jpeg', 0.95);
  }

  // 4. Download 9:16 Story Image
  if (btnDownload) {
    btnDownload.addEventListener('click', () => {
      const filename = currentSubmissionData?.id 
        ? `OOH_Story_9x16_${currentSubmissionData.id}.jpg` 
        : `OOH_Story_9x16_${Date.now()}.jpg`;

      if (canvasElement && renderer) {
        renderer.render(messageInput ? messageInput.value : '', emailInput ? emailInput.value : '');
        downloadCanvasDirectly(canvasElement, filename);
        showToast('📥 Đã tải ảnh Story 9:16 về thiết bị!');
        return;
      }

      if (currentSubmissionData && currentSubmissionData.id) {
        window.location.href = `/api/submissions/${currentSubmissionData.id}/download`;
        showToast('📥 Đã tải ảnh Story 9:16 về thiết bị!');
        return;
      }
    });
  }

  // 5. Native / Web Share API for Instagram & Facebook Stories
  if (btnShareIg) {
    btnShareIg.addEventListener('click', async () => {
      await triggerSocialShare('Instagram Story');
    });
  }

  if (btnShareFb) {
    btnShareFb.addEventListener('click', async () => {
      await triggerSocialShare('Facebook Story');
    });
  }

  // 6. Copy Direct Preview Share Link
  if (btnCopyLink) {
    btnCopyLink.addEventListener('click', () => {
      if (!currentSubmissionData) return;
      const shareUrl = `${window.location.origin}/preview/${currentSubmissionData.id}`;
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('📋 Đã sao chép liên kết chia sẻ!');
      });
    });
  }

  async function triggerSocialShare(platformName) {
    if (!canvasElement || !renderer) return;
    renderer.render(messageInput.value, emailInput ? emailInput.value : '');
    
    // Record share analytics in backend
    if (currentSubmissionData && currentSubmissionData.id) {
      fetch(`/api/submissions/${currentSubmissionData.id}/share`, { method: 'POST' }).catch(() => {});
    }

    // Try Web Share API with File (Mobile Story Share support)
    try {
      canvasElement.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], `ooh_story_${Date.now()}.png`, { type: 'image/png' });
          const shareUrl = currentSubmissionData 
            ? `${window.location.origin}/preview/${currentSubmissionData.id}` 
            : window.location.href;

          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: 'Lời nhắn OOH Billboard Đường Phố 9:16',
              text: `Xem lời nhắn của tôi trên biển quảng cáo ngoài trời! 🌟 ${shareUrl}`,
              url: shareUrl,
            });
            showToast(`✨ Đã mở menu chia sẻ ${platformName}!`);
            return;
          }
        }
        downloadCanvasDirectly(canvasElement, `OOH_Story_9x16_${Date.now()}.png`);
      }, 'image/png');
    } catch (err) {
      console.warn('Web share failed or dismissed:', err);
      downloadCanvasDirectly(canvasElement, `OOH_Story_9x16_${Date.now()}.png`);
    }

    if (platformName.includes('Instagram')) {
      showToast('📸 Đã tải ảnh Story 9:16! Đang mở Instagram...');
      setTimeout(() => {
        window.open('https://instagram.com', '_blank');
      }, 1000);
    } else {
      showToast('👍 Đã tải ảnh Story 9:16! Đang mở Facebook...');
      setTimeout(() => {
        window.open('https://facebook.com', '_blank');
      }, 1000);
    }
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }
});
