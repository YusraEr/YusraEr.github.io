import AppKit
import Foundation
import Vision

// lihat FOLDER GAMBAR... : menulis topeng orang ke FOLDER/<urutan>.png dan kotak tulisan + jumlah wajah (0..1 dari kiri atas) ke keluaran.
var hasil: [[String: Any]] = []
for (i, berkas) in CommandLine.arguments.dropFirst(2).enumerated() {
  let teks = VNRecognizeTextRequest(), orang = VNGeneratePersonSegmentationRequest(), wajah = VNDetectFaceRectanglesRequest()
  teks.recognitionLevel = .accurate; teks.usesLanguageCorrection = false; teks.minimumTextHeight = 0.008
  orang.qualityLevel = .accurate; orang.outputPixelFormat = kCVPixelFormatType_OneComponent8
  // gagal membaca harus menghentikan skrip: tanpa hasil ini poster berwajah bisa lolos
  let baca = { (r: [VNRequest]) in try VNImageRequestHandler(url: URL(fileURLWithPath: berkas)).perform(r) }
  do {
    try baca([orang, wajah])
    do { try baca([teks]) } catch { teks.recognitionLevel = .fast; try baca([teks]) } // pembaca akurat kadang tidak bisa dipakai di Neural Engine
  } catch { FileHandle.standardError.write(Data("\(berkas): \(error)\n".utf8)); exit(1) }
  if let p = orang.results?.first?.pixelBuffer {
    try! NSBitmapImageRep(ciImage: CIImage(cvPixelBuffer: p)).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(CommandLine.arguments[1])/\(i).png"))
  }
  hasil.append(["teks": (teks.results ?? []).map { [$0.boundingBox.minX, 1 - $0.boundingBox.maxY, $0.boundingBox.width, $0.boundingBox.height].map { Double($0) } }, "wajah": (wajah.results ?? []).count])
}
print(String(data: try! JSONSerialization.data(withJSONObject: hasil), encoding: .utf8)!)
