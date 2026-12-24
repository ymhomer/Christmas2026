const reveal = new Audio(new URL('./audio/reveal.mp3', import.meta.url));
reveal.preload = 'auto';

export function playReveal() {
  // Start within the tap gesture before the animation advances.
  reveal.play().catch(() => {
    // The visual reveal can still finish when audio is blocked.
  });
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) reveal.pause();
});
