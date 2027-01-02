import AppKit
import PDFKit
import Vision

// impor LEBAR FOLDER BERKAS[:HALAMAN]... : menulis FOLDER/<urutan>.png dengan nomor telepon, nomor rekening, dan kode QR tersensor.
let a = CommandLine.arguments, lebar = Int(a[1])!
// 9 angka atau lebih yang hanya dipisah spasi, strip, atau kurung; harga memakai titik jadi tidak ikut
let nomor = try! NSRegularExpression(pattern: #"\+?\(?\d(?:[ \-()]{0,2}\d){8,}"#)

/// Nomor yang tertulis sebagai teks di halaman PDF; letaknya pasti, tidak bergantung pada pembacaan gambar.
func nomorPDF(_ jalur: String, _ hal: Int) -> [CGRect] {
  guard let d = PDFDocument(url: URL(fileURLWithPath: jalur)), let p = d.page(at: hal - 1), let t = p.string else { return [] }
  let b = p.bounds(for: .cropBox)
  return nomor.matches(in: t, range: NSRange(t.startIndex..., in: t)).flatMap { (p.selection(for: $0.range)?.selectionsByLine() ?? []).map { l in
    let k = l.bounds(for: p); return CGRect(x: (k.minX - b.minX) / b.width, y: (k.minY - b.minY) / b.height, width: k.width / b.width, height: k.height / b.height) } }
}

func muat(_ jalur: String, _ hal: Int?) -> CGContext? {
  let url = URL(fileURLWithPath: jalur), ruang = CGColorSpace(name: CGColorSpace.sRGB)!
  func kanvas(_ w: CGFloat, _ h: CGFloat) -> CGContext {
    let l = min(CGFloat(lebar), hal == nil ? w : .infinity), c = CGContext(data: nil, width: Int(l), height: Int((l * h / w).rounded()), bitsPerComponent: 8, bytesPerRow: 0, space: ruang, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    c.interpolationQuality = .high; c.setFillColor(.white); c.fill(CGRect(x: 0, y: 0, width: c.width, height: c.height)); return c
  }
  if let hal {
    guard let d = PDFDocument(url: url), let p = d.page(at: hal - 1) else { return nil }
    let b = p.bounds(for: .cropBox), c = kanvas(b.width, b.height)
    c.scaleBy(x: CGFloat(c.width) / b.width, y: CGFloat(c.height) / b.height); withExtendedLifetime(d) { p.draw(with: .cropBox, to: c) }; return c
  }
  guard let s = CGImageSourceCreateWithURL(url as CFURL, nil), let g = CGImageSourceCreateImageAtIndex(s, 0, nil) else { return nil }
  let c = kanvas(CGFloat(g.width), CGFloat(g.height)); c.draw(g, in: CGRect(x: 0, y: 0, width: c.width, height: c.height)); return c
}
/// Kotak-kotak besar warna rata-rata: angkanya tidak bisa dikembalikan.
func sensor(_ c: CGContext, _ utuh: CGImage, _ k: CGRect) {
  let w = CGFloat(c.width), h = CGFloat(c.height), r = CGRect(x: k.minX * w, y: k.minY * h, width: k.width * w, height: k.height * h).insetBy(dx: -4, dy: -3).integral.intersection(CGRect(x: 0, y: 0, width: w, height: h))
  guard let g = utuh.cropping(to: CGRect(x: r.minX, y: h - r.maxY, width: r.width, height: r.height)) else { return }
  let nx = r.width > 2 * r.height ? 6 : 7, ny = r.width > 2 * r.height ? 1 : 7
  let kecil = CGContext(data: nil, width: nx, height: ny, bitsPerComponent: 8, bytesPerRow: 0, space: c.colorSpace!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  kecil.interpolationQuality = .high; kecil.draw(g, in: CGRect(x: 0, y: 0, width: nx, height: ny))
  c.saveGState(); c.concatenate(c.ctm.inverted()); c.interpolationQuality = .none; c.draw(kecil.makeImage()!, in: r); c.restoreGState()
}

for (i, arg) in a.dropFirst(3).enumerated() {
  let bagian = arg.split(separator: ":"), hal = bagian.count > 1 ? Int(bagian.last!) : nil, jalur = hal == nil ? arg : bagian.dropLast().joined(separator: ":")
  guard let c = muat(jalur, hal) else { FileHandle.standardError.write(Data("tidak terbaca: \(arg)\n".utf8)); exit(1) }
  let utuh = c.makeImage()!, teks = VNRecognizeTextRequest(), kode = VNDetectBarcodesRequest()
  teks.recognitionLevel = .accurate; teks.usesLanguageCorrection = false; teks.minimumTextHeight = 0.004
  // pembaca akurat kadang tidak bisa dipakai di Neural Engine; yang cepat cukup untuk angka. Keduanya gagal = berhenti, supaya tidak ada yang tertulis tanpa diperiksa
  do { try VNImageRequestHandler(cgImage: utuh).perform([kode]); do { try VNImageRequestHandler(cgImage: utuh).perform([teks]) } catch { teks.recognitionLevel = .fast; try VNImageRequestHandler(cgImage: utuh).perform([teks]) } }
  catch { FileHandle.standardError.write(Data("\(arg): \(error)\n".utf8)); exit(1) }
  var kotak = (kode.results ?? []).map(\.boundingBox) + (hal.map { nomorPDF(jalur, $0) } ?? [])
  for t in (teks.results ?? []).compactMap({ $0.topCandidates(1).first }) {
    for m in nomor.matches(in: t.string, range: NSRange(t.string.startIndex..., in: t.string)) { if let r = Range(m.range, in: t.string), let b = try? t.boundingBox(for: r) { kotak.append(b.boundingBox) } }
  }
  kotak.forEach { sensor(c, utuh, $0) }
  try! NSBitmapImageRep(cgImage: c.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(a[2])/\(i).png"))
  print(kotak.count)
}
