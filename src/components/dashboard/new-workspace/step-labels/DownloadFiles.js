export const descargarArchivoTXT = (contenidoTexto,fileName) => {
  const blob = new Blob([contenidoTexto], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName + '.txt';
  document.body.appendChild(link);
  link.click();
  return document.body.removeChild(link);
};
