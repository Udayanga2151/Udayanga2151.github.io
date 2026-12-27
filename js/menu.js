// Closes the phone menu after a link is chosen, on Escape, or on a tap outside it.
const menu = document.querySelector('.menu');
document.addEventListener('click', e => {
  if (!e.target.closest('.menu') || e.target.closest('.menu a')) menu.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});
