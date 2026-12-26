export function downloadFile(name: string, type: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Safari lee el Blob después del clic.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 10_000);
}
