export async function copyText(input: HTMLInputElement): Promise<boolean> {
  // Browsers only offer the clipboard on HTTPS and localhost.
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(input.value);

      return true;
    } catch {
      return false;
    }
  }

  input.focus();
  input.setSelectionRange(0, input.value.length);

  return document.execCommand("copy");
}
