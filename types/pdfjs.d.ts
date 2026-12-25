// The built-for-older-browsers copy of pdf.js is the same library as the main one, which is what has the types.
declare module "pdfjs-dist/legacy/build/pdf.min.mjs" {
  export * from "pdfjs-dist";
}
