const pageWidth = 595;
const pageHeight = 842;
export type WorksheetRow = { char: string; clue?: string; medians?: readonly (readonly (readonly [number, number])[])[] };
export type WorksheetOptions = { mode: "copy" | "strokes" | "quiz"; grid: "square" | "rice"; columns: number; showHints: boolean };
type PageKind = WorksheetOptions["mode"] | "answers";

async function rasterPage(rows: readonly WorksheetRow[], options: WorksheetOptions, kind: PageKind) {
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
  const title = { copy: "Phiếu chép chữ Hán", strokes: "Phiếu thứ tự nét", quiz: "Phiếu tự kiểm", answers: "Đáp án phiếu tự kiểm" }[kind];
  ctx.fillText("Jiayou · " + title, 53, 38);

  const cell = 470 / options.columns;
  const gridX = 53;
  const font = '29px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
  for (const [index, row] of rows.entries()) {
    const y = 79 + index * (cell + 12);
    if ((options.showHints || kind === "quiz" || kind === "answers") && row.clue) {
      ctx.font = "9px system-ui";
      ctx.fillStyle = "#141414";
      ctx.fillText(row.clue, gridX, y - 8, 470);
    }
    for (let column = 0; column < options.columns; column++) {
      const x = gridX + column * cell;
      ctx.lineWidth = .6;
      ctx.strokeStyle = "#494949";
      ctx.strokeRect(x, y, cell, cell);
      ctx.strokeStyle = "#aaaaaa";
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(x + cell / 2, y);
      ctx.lineTo(x + cell / 2, y + cell);
      ctx.moveTo(x, y + cell / 2);
      ctx.lineTo(x + cell, y + cell / 2);
      if (options.grid === "rice") {
        ctx.moveTo(x, y);
        ctx.lineTo(x + cell, y + cell);
        ctx.moveTo(x + cell, y);
        ctx.lineTo(x, y + cell);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      if (column !== 0 || kind === "quiz") continue;
      if (kind === "strokes" && row.medians) {
        const position = ([sx, sy]: readonly [number, number]) =>
          [x + 5 + sx / 1024 * (cell - 10), y + 5 + (900 - sy) / 1024 * (cell - 10)] as const;
        for (const path of row.medians) {
          ctx.beginPath();
          for (const [i, point] of path.entries()) {
            const [px, py] = position(point);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = "#444444";
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
        ctx.font = "6px system-ui";
        for (const [i, path] of row.medians.entries()) {
          if (!path[0]) continue;
          const [px, py] = position(path[0]);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(px - 1, py - 4, 7, 7);
          ctx.fillStyle = "#141414";
          ctx.fillText(String(i + 1), px, py);
        }
      } else {
        ctx.font = font;
        ctx.fillStyle = kind === "copy" ? "#777777" : "#141414";
        ctx.fillText(row.char, x + (cell - ctx.measureText(row.char).width) / 2, y + cell / 2);
      }
    }
  }
  ctx.font = "9px system-ui";
  ctx.fillStyle = "#141414";
  if (kind === "strokes") ctx.fillText("Make Me a Hanzi / Arphic Public License · Giấy phép và dữ liệu tại Jiayou", 53, 816);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => {
    if (blob) resolve(blob);
    else reject(new Error("image unavailable"));
  }, "image/jpeg", .96));
}

export async function worksheetPdf(rows: readonly WorksheetRow[], options: WorksheetOptions) {
  const kinds: PageKind[] = options.mode === "quiz" ? ["quiz", "answers"] : [options.mode];
  const rowsPerPage = Math.floor(718 / (470 / options.columns + 12));
  const groups = Array.from({ length: Math.ceil(rows.length / rowsPerPage) }, (_, i) => rows.slice(i * rowsPerPage, (i + 1) * rowsPerPage));
  const images = await Promise.all(kinds.flatMap((kind) => groups.map((group) => rasterPage(group, options, kind))));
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
  object(2, "<< /Type /Pages /Kids [" + images.map((_, i) => (3 + i * 3) + " 0 R").join(" ") + "] /Count " + images.length + " >>");
  for (const [i, raster] of images.entries()) {
    const id = 3 + i * 3;
    object(id, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Sheet " + (id + 1) + " 0 R >> >> /Contents " + (id + 2) + " 0 R >>");
    object(id + 1, "<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + raster.size + " >>\nstream\n", raster);
    object(id + 2, "<< /Length " + commands.length + " >>\nstream\n" + commands + "endstream");
  }
  const crossReference = bytes;
  append("xref\n0 " + offsets.length + "\n0000000000 65535 f \n");
  for (let i = 1; i < offsets.length; i++) append(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
  append("trailer\n<< /Size " + offsets.length + " /Root 1 0 R >>\nstartxref\n" + crossReference + "\n%%EOF\n");
  return new Blob(parts, { type: "application/pdf" });
}
