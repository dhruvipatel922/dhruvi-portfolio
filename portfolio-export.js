(() => {
  const data = window.PORTFOLIO_EXPORT_DATA;
  const toolbar = document.querySelector('.toolbar');
  const controls = document.createElement('div');
  controls.className = 'export-controls';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'export-button';
  button.textContent = 'Export PDF';
  const status = document.createElement('span');
  status.className = 'export-status';
  status.setAttribute('role', 'status');
  controls.append(button, status);
  toolbar.after(controls);

  async function createPortfolio(dark) {
    const { jsPDF } = window.jspdf;
    const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
    const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    const bg = dark ? [16, 24, 39] : [255, 255, 255];
    const ink = dark ? [237, 244, 255] : [23, 38, 61];
    const muted = dark ? [180, 195, 216] : [82, 100, 123];
    const accent = dark ? [168, 198, 255] : [36, 92, 197];
    const chip = dark ? [38, 57, 86] : [234, 241, 255];
    const margin = 18, usable = 174, bottom = 276;
    let y = 0;

    function paintPage() {
      doc.setFillColor(...bg);
      doc.rect(0, 0, 210, 297, 'F');
      doc.setFillColor(...accent);
      doc.rect(margin, 12, 12, 1.2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...muted);
      doc.text('DHRUVI NONGHANVADRA  /  PORTFOLIO', margin, 19);
      y = 27;
    }
    function nextPage() { doc.addPage(); paintPage(); }
    function ensureSpace(height) { if (y + height > bottom) nextPage(); }
    function write(text, size, color, bold = false, indent = 0, url) {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(String(text), usable - indent);
      const lineHeight = size * .42;
      for (const line of lines) {
        ensureSpace(lineHeight + 1);
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        doc.setTextColor(...color);
        if (url) doc.textWithLink(line, margin + indent, y, { url });
        else doc.text(line, margin + indent, y);
        y += lineHeight;
      }
    }
    function drawChips(text) {
      y += 3;
      const size = 8, pad = 2.1, gap = 1.8, height = 6.3;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(size);
      let x = margin;
      ensureSpace(height + 2);
      for (const label of text.split(',').map(s => s.trim()).filter(Boolean)) {
        const width = doc.getTextWidth(label) + pad * 2;
        if (x + width > margin + usable) {
          x = margin;
          y += height + gap;
          ensureSpace(height + 2);
        }
        doc.setFillColor(...chip);
        doc.setDrawColor(...accent);
        doc.setLineWidth(.15);
        doc.roundedRect(x, y - 4.4, width, height, 2.4, 2.4, 'FD');
        doc.setTextColor(...accent);
        doc.text(label, x + pad, y);
        x += width + gap;
      }
      y += height + 2;
    }
    function bullet(text) {
      ensureSpace(7);
      doc.setFillColor(...accent);
      doc.circle(margin + 2, y - 1.1, .75, 'F');
      write(text, 10, muted, false, 6);
      y += .8;
    }

    async function roundedPhoto() {
      try {
        const source = localStorage.getItem('profile-photo');
        if (!source || !source.startsWith('data:image/')) return null;
        const image = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = source;
        });
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 256;
        const ctx = canvas.getContext('2d');
        const radius = 36, side = 256;
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(side - radius, 0);
        ctx.quadraticCurveTo(side, 0, side, radius);
        ctx.lineTo(side, side - radius);
        ctx.quadraticCurveTo(side, side, side - radius, side);
        ctx.lineTo(radius, side);
        ctx.quadraticCurveTo(0, side, 0, side - radius);
        ctx.lineTo(0, radius);
        ctx.quadraticCurveTo(0, 0, radius, 0);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(image, 0, 0, side, side);
        return canvas.toDataURL('image/png');
      } catch (_) { return null; }
    }
    const portrait = await roundedPhoto();
    paintPage();
    data.pages.forEach((page, index) => {
      if (index) {
        y += 8;
        ensureSpace(24);
      }
      write(page.title, 17, ink, true);
      if (index) {
        doc.setDrawColor(...accent);
        doc.setLineWidth(.3);
        doc.line(margin, y - 2.5, margin + usable, y - 2.5);
        y += 3;
      }
      let profileTop = null;
      page.blocks.forEach(block => {
        if (block.kind === 'h1' && block.text.toLowerCase() === page.title.toLowerCase()) return;
        if (index === 0 && block.text === 'Professional profile') return;
        if (index === 0 && block.kind === 'h1' && portrait) {
          profileTop = y - 5;
          doc.addImage(portrait, 'PNG', 174, profileTop, 17, 17);
        }
        switch (block.kind) {
          case 'h1': write(block.text, 15, ink, true); y += 1; break;
          case 'h2': y += 2; ensureSpace(10); write(block.text, 12, accent, true); y += 1; break;
          case 'h3': y += 1; ensureSpace(8); write(block.text, 10.5, ink, true); y += 1; break;
          case 'bullet': bullet(block.text); break;
          case 'chips': drawChips(block.text); break;
          case 'link': write(block.text + ': ' + block.url, 9, accent, false, 0, block.url); y += 1; break;
          default: write(block.text, 10, block.url ? accent : muted, false, 0, block.url); y += 1.5;
        }
        if (profileTop !== null && block.text === 'Software Engineer') {
          y = Math.max(y, profileTop + 19);
          profileTop = null;
        }
      });
    });

    const portfolio = await PDFDocument.load(doc.output('arraybuffer'));
    const resumeBytes = Uint8Array.from(atob(data.resume), c => c.charCodeAt(0));
    const resume = await PDFDocument.load(resumeBytes);
    const embedded = await portfolio.embedPage(resume.getPage(0));
    const resumePage = portfolio.addPage([595.28, 841.89]);
    const { width, height } = resumePage.getSize();
    const mm = 72 / 25.4;
    resumePage.drawRectangle({ x: 0, y: 0, width, height, color: rgb(1, 1, 1) });
    const box = { x: 12 * mm, y: 17 * mm, width: width - 24 * mm, height: height - 29 * mm };
    const scale = Math.min(box.width / embedded.width, box.height / embedded.height);
    const rw = embedded.width * scale, rh = embedded.height * scale;
    const rx = box.x + (box.width - rw) / 2, ry = box.y + (box.height - rh) / 2;
    resumePage.drawPage(embedded, { x: rx, y: ry, width: rw, height: rh });

    const font = await portfolio.embedFont(StandardFonts.Helvetica);
    const pages = portfolio.getPages();
    pages.forEach((page, index) => {
      page.drawText('Portfolio  |  ' + (index + 1) + ' / ' + pages.length, {
        x: 18 * mm, y: 9 * mm, size: 8, font,
        color: index === pages.length - 1 ? rgb(.32, .39, .48) : rgb(...muted.map(v => v / 255))
      });
    });
    return await portfolio.save();
  }

  button.addEventListener('click', async () => {
    const preview = window.open('', '_blank');
    if (preview) {
      preview.opener = null;
      preview.document.title = 'Preparing portfolio PDF';
      preview.document.body.textContent = 'Preparing your portfolio PDF...';
    }
    button.disabled = true;
    status.textContent = 'Preparing PDF...';
    try {
      const dark = document.documentElement.dataset.theme === 'dark';
      const bytes = await createPortfolio(dark);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Dhruvi-Nonghanvadra-Portfolio-' + (dark ? 'dark' : 'light') + '.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (preview && !preview.closed) {
        preview.location.replace(url);
        status.textContent = '';
      } else {
        status.textContent = 'PDF downloaded. Allow pop-ups to open the print preview.';
      }
      setTimeout(() => URL.revokeObjectURL(url), 600000);
    } catch (error) {
      if (preview && !preview.closed) preview.close();
      status.textContent = 'Could not export the PDF. Please try again.';
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });
})();
