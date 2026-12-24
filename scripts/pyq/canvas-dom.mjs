import { DOMMatrix, ImageData, Path2D } from "@napi-rs/canvas";

// pdfjs looks these up on the global object when it renders in Node.
globalThis.DOMMatrix = DOMMatrix;
globalThis.ImageData = ImageData;
globalThis.Path2D = Path2D;
