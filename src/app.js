"use strict";

// Draws the QR code for the current input on every change. Uses qrcodegen.js
// (Project Nayuki's library, compiled from qrcodegen.ts) for the encoding.
(() => {
  const QrCode = qrcodegen.QrCode;
  const ECC = {
    L: QrCode.Ecc.LOW,
    M: QrCode.Ecc.MEDIUM,
    Q: QrCode.Ecc.QUARTILE,
    H: QrCode.Ecc.HIGH,
  };
  const ECC_NAMES = ["Low", "Medium", "Quartile", "High"];
  // Downloaded PNGs are at least this many pixels wide.
  const PNG_MIN_SIZE = 1024;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const text = document.getElementById("text");
  const count = document.getElementById("count");
  const border = document.getElementById("border");
  const borderValue = document.getElementById("border-value");
  const codeBox = document.getElementById("code");
  const meta = document.getElementById("meta");
  const pngButton = document.getElementById("download-png");
  const svgButton = document.getElementById("download-svg");

  let current = null; // { qr, border } of the code on screen, or null

  function selectedEcc() {
    return ECC[document.querySelector('input[name="ecc"]:checked').value];
  }

  // One path for all dark modules, so the SVG stays small and renders
  // without hairline gaps between modules.
  function svgPath(qr, border) {
    const parts = [];
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.getModule(x, y)) parts.push(`M${x + border},${y + border}h1v1h-1z`);
      }
    }
    return parts.join("");
  }

  function svgElement(qr, border) {
    const dim = qr.size + border * 2;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("xmlns", SVG_NS);
    svg.setAttribute("viewBox", `0 0 ${dim} ${dim}`);
    svg.setAttribute("shape-rendering", "crispEdges");
    const bg = document.createElementNS(SVG_NS, "rect");
    bg.setAttribute("width", "100%");
    bg.setAttribute("height", "100%");
    bg.setAttribute("fill", "#ffffff");
    const fg = document.createElementNS(SVG_NS, "path");
    fg.setAttribute("d", svgPath(qr, border));
    fg.setAttribute("fill", "#000000");
    svg.append(bg, fg);
    return svg;
  }

  function render() {
    const value = text.value;
    const b = Number(border.value);
    borderValue.textContent = String(b);
    const bytes = new TextEncoder().encode(value).length;
    count.textContent = value ? `${value.length} characters, ${bytes} bytes` : "";

    if (!value) {
      show(null, "Type something to get a code.");
      return;
    }
    let qr;
    try {
      qr = QrCode.encodeText(value, selectedEcc());
    } catch (e) {
      show(null, "Too long for a QR code. Shorten the text or lower the error correction.");
      return;
    }
    // The library raises the level when that fits in the same size for free.
    const level = ECC_NAMES[qr.errorCorrectionLevel.ordinal];
    const raised = qr.errorCorrectionLevel !== selectedEcc() ? " (raised, same size)" : "";
    show({ qr, border: b },
      `Version ${qr.version} · ${qr.size} × ${qr.size} modules · ${level} error correction${raised}`);
  }

  function show(code, message) {
    current = code;
    codeBox.replaceChildren(code ? svgElement(code.qr, code.border) : placeholder());
    codeBox.classList.toggle("empty", !code);
    meta.textContent = message;
    pngButton.disabled = svgButton.disabled = !code;
  }

  function placeholder() {
    const div = document.createElement("div");
    div.className = "placeholder";
    return div;
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadSvg() {
    if (!current) return;
    const svg = svgElement(current.qr, current.border);
    const source = '<?xml version="1.0" encoding="UTF-8"?>\n' +
      new XMLSerializer().serializeToString(svg) + "\n";
    download(new Blob([source], { type: "image/svg+xml" }), "qr-code.svg");
  }

  // Whole pixels per module, so the PNG stays sharp.
  function downloadPng() {
    if (!current) return;
    const { qr, border } = current;
    const dim = qr.size + border * 2;
    const scale = Math.ceil(PNG_MIN_SIZE / dim);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = dim * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000000";
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.getModule(x, y)) ctx.fillRect((x + border) * scale, (y + border) * scale, scale, scale);
      }
    }
    canvas.toBlob((blob) => download(blob, "qr-code.png"), "image/png");
  }

  text.addEventListener("input", render);
  border.addEventListener("input", render);
  for (const radio of document.querySelectorAll('input[name="ecc"]')) {
    radio.addEventListener("change", render);
  }
  pngButton.addEventListener("click", downloadPng);
  svgButton.addEventListener("click", downloadSvg);

  render();
})();
