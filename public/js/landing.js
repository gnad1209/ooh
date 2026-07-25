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

      // Generate 9:16 high quality Base64 PNG image
      const oohImageBase64 = renderer ? renderer.render(message, email) : '';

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
            oohImageBase64,
          }),
        });

        const result = await response.json();

        if (result.success) {
          currentSubmissionData = result.data;
          // Set preview image in modal
          modalPreviewImg.src = oohImageBase64;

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

  // 4. Download 9:16 Story Image
  if (btnDownload) {
    btnDownload.addEventListener('click', () => {
      if (!renderer) return;
      const dataUrl = renderer.render(messageInput.value, emailInput.value);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `OOH_Story_9x16_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('📥 Đã tải ảnh Story 9:16 về thiết bị!');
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
    if (!renderer) return;
    const dataUrl = renderer.render(messageInput.value, emailInput.value);
    
    // Record share analytics in backend
    if (currentSubmissionData && currentSubmissionData.id) {
      fetch(`/api/submissions/${currentSubmissionData.id}/share`, { method: 'POST' }).catch(() => {});
    }

    // Try Web Share API with File (Mobile Story Share support)
    try {
      const blob = await (await fetch(dataUrl)).blob();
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
    } catch (err) {
      console.warn('Web share failed or dismissed:', err);
    }

    // Fallback: Automatic image download + direct app link
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `OOH_Story_9x16_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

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
