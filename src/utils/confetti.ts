import confetti from 'canvas-confetti';

let confettiCanvas: HTMLCanvasElement | null = null;

export function launchConfetti() {
  // Create the canvas only once
  if (!confettiCanvas) {
    confettiCanvas = document.createElement('canvas');
    confettiCanvas.id = 'confetti-canvas';
    confettiCanvas.style.position = 'fixed';
    confettiCanvas.style.top = '0';
    confettiCanvas.style.left = '0';
    confettiCanvas.style.width = '100%';
    confettiCanvas.style.height = '100%';
    confettiCanvas.style.pointerEvents = 'none';
    confettiCanvas.style.zIndex = '99999'; // Ensure it's above v-dialog

    document.body.appendChild(confettiCanvas);
  }

  const myConfetti = confetti.create(confettiCanvas, {
    resize: true,
    useWorker: true,
  });

  myConfetti({
    particleCount: 200,
    spread: 360,
    origin: { x: 0.5, y: 0.5 },
    startVelocity: 50,
    ticks: 200,
    gravity: 0.6,
    scalar: 1.2,
    colors: [
      '#f94144',
      '#f3722c',
      '#f9c74f',
      '#90be6d',
      '#43aa8b',
      '#577590',
      '#277da1',
      '#9b5de5',
      '#ff006e',
      '#8338ec',
    ],
  });

  // Optional: clean up canvas after 5 seconds
  setTimeout(() => {
    if (confettiCanvas) {
      confettiCanvas.remove();
      confettiCanvas = null;
    }
  }, 5000);
}
