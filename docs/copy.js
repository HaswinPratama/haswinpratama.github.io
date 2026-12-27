for (const b of document.querySelectorAll('.copy')) {
  if (!navigator.clipboard) continue;
  b.hidden = false;
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.parentElement.querySelector('code').textContent);
      b.textContent = 'Copied';
    } catch { b.textContent = 'Copy failed. Select the text instead.'; }
    setTimeout(() => { b.textContent = 'Copy citation'; }, 2000);
  });
}
