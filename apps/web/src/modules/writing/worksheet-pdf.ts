const pageWidth = 595;
const pageHeight = 842;

/** Renders the local device's CJK glyphs without downloading or redistributing a font. */
export async function worksheetPdf(chars: readonly string[]) {
  const canvas = document.createElement("canvas");
  canvas.width = pageWidth * 2;
  canvas.height = pageHeight * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");

  ctx.scale(2, 2);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, pageWidth, pageHeight);
  ctx.fillStyle = "#141414";
  ctx.textBaseline = "middle";
  ctx.font = "18px system-ui";
  ctx.fillText("Jiayou · Phiếu luyện viết chữ Hán", 53, 38);
  const cell = 47;
  const gridX = 53;
  const gridTop = 65;
  ctx.lineWidth = .6;
  for (const [row, char] of chars.slice(0, 12).entries()) {
    const y = gridTop + row * (cell + 7);
    for (let column = 0; column < 10; column++) {
      const x = gridX + column * cell;
      ctx.strokeStyle = "#494949";
      ctx.strokeRect(x, y, cell, cell);
      ctx.strokeStyle = "#aaaaaa";
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(x + cell / 2, y);
      ctx.lineTo(x + cell / 2, y + cell);
      ctx.moveTo(x, y + cell / 2);
      ctx.lineTo(x + cell, y + cell / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (column !== 0) continue;
      ctx.font = '29px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
      ctx.fillText(char, x + (cell - ctx.measureText(char).width) / 2, y + cell / 2);
    }
  }
  const raster = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => {
    if (blob) resolve(blob);
    else reject(new Error("image unavailable"));
  }, "image/jpeg", .96));
  const commands = "q 595 0 0 842 0 0 cm /Sheet Do Q\n";
  const parts: BlobPart[] = [];
  const offsets: number[] = [];
  let bytes = 0;
  function append(text: string) {
    const encoded = new TextEncoder().encode(text);
    bytes += encoded.length;
    parts.push(encoded);
  }
  function object(id: number, body: string, data?: Blob) {
    offsets[id] = bytes;
    append(id + " 0 obj\n" + body);
    if (data) { parts.push(data); bytes += data.size; append("\nendstream"); }
    append("\nendobj\n");
  }

  append("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>");
  object(4, "<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + raster.size + " >>\nstream\n", raster);
  object(5, "<< /Length " + commands.length + " >>\nstream\n" + commands + "endstream");
  const crossReference = bytes;
  append("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) append(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
  append("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + crossReference + "\n%%EOF\n");
  return new Blob(parts, { type: "application/pdf" });
}
