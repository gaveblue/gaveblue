"use strict";
(() => {
  const base = new URL(".", document.currentScript.src);
  const max = 10 * 1024 * 1024;
  const heic = file => /\.(heic|heif)$/i.test(file?.name || "") || /^image\/(heic|heif)(-sequence)?$/i.test(file?.type || "");
  window.pessoasIsHeic = heic;
  window.preparePessoasDocument = async file => {
    if (!file || file.size < 1 || file.size > max) throw Error("Selecione um arquivo de até 10 MB.");
    if (!heic(file)) return file;
    try {
      const { heicTo, isHeic } = await import(new URL("vendor/heic-to-1.6.7.js",base).href);
      if (!(await isHeic(file))) throw Error("Formato inválido");
      const result = await Promise.race([
        heicTo({blob:file,type:"image/jpeg",quality:0.92}),
        new Promise((_,reject) => setTimeout(() => reject(Error("Tempo limite")),45000))
      ]);
      if (!(result instanceof Blob) || !result.size || result.size > max) throw Error("Imagem muito grande");
      return new File([result],file.name.replace(/\.(heic|heif)$/i,"")+".jpg",{type:"image/jpeg"});
    } catch {
      throw Error("Não foi possível converter esta foto HEIC/HEIF. Tente outra foto ou exporte-a como JPG.");
    }
  };
})();
