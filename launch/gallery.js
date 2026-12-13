const modal = document.querySelector('dialog');
if (modal) {
  document.querySelector('.zoom').onclick = () => modal.showModal();
  modal.onclick = () => modal.close();
}
const copy = document.querySelector('#copy');
const label = copy.querySelector('span');
const original = label.textContent;
let reset;
copy.onclick = async () => {
  const url = document.querySelector('link[rel=canonical]').href;
  try {
    await navigator.clipboard.writeText(url);
    label.textContent = document.documentElement.lang === 'ar' ? 'نُسخ الرابط' : 'Link copied';
    clearTimeout(reset);
    reset = setTimeout(() => { label.textContent = original; }, 2200);
  } catch {
    window.prompt(original, url);
  }
};
