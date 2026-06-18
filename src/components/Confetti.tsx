import { useEffect, useRef } from 'react';

interface ConfettiProps {
  onComplete?: () => void;
}

interface Particle {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  color: string;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
  shape: 'circle' | 'square' | 'triangle' | 'stripe';
}

const PALETTE = [
  '#10b981', // emerald 500
  '#059669', // emerald 600
  '#34d399', // emerald 400
  '#14b8a6', // teal 500
  '#2dd4bf', // teal 400
  '#f59e0b', // amber 500
  '#6366f1', // indigo 50
  '#a855f7', // purple 500
  '#3b82f6', // blue 500
];

export default function Confetti({ onComplete }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const particleCount = 180;

    // Set dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Shape helper
    const shapes: ('circle' | 'square' | 'triangle' | 'stripe')[] = ['square', 'circle', 'triangle', 'stripe'];

    // Generate confetti particle from a source (left or right bottom corner)
    const createParticle = (side: 'left' | 'right' | 'center'): Particle => {
      let x = 0;
      let y = canvas.height;
      let angle = 0;
      let speed = 14 + Math.random() * 16;

      if (side === 'left') {
        x = -10;
        y = canvas.height + 10;
        // Shoot up and right
        angle = -Math.PI / 4 + (Math.random() - 0.5) * 0.35;
      } else if (side === 'right') {
        x = canvas.width + 10;
        y = canvas.height + 10;
        // Shoot up and left
        angle = -3 * Math.PI / 4 + (Math.random() - 0.5) * 0.35;
      } else {
        // Shoot up from the middle-bottom
        x = canvas.width / 2;
        y = canvas.height + 15;
        angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
        speed = 10 + Math.random() * 15;
      }

      const radiusX = 4 + Math.random() * 5;
      const radiusY = 7 + Math.random() * 6;

      return {
        x,
        y,
        radiusX,
        radiusY,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.15,
        opacity: 1,
        wobble: Math.random() * Math.PI,
        wobbleSpeed: 0.05 + Math.random() * 0.08,
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      };
    };

    // Initialize particles: disperse evenly from left and right cannons + center splash
    for (let i = 0; i < particleCount; i++) {
      if (i % 3 === 0) {
        particles.push(createParticle('left'));
      } else if (i % 3 === 1) {
        particles.push(createParticle('right'));
      } else {
        particles.push(createParticle('center'));
      }
    }

    const gravity = 0.38;
    const airResistance = 0.982;
    const wind = 0.05;

    // Animation Loop
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let activeParticles = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Apply forces
        p.vx *= airResistance;
        p.vy *= airResistance;
        p.vy += gravity;
        p.vx += (Math.random() - 0.5) * wind;

        p.x += p.vx;
        p.y += p.vy;

        p.rotation += p.rotationSpeed;
        p.wobble += p.wobbleSpeed;

        // Start fading when falling down past middle screen
        if (p.vy > 0 && p.y > canvas.height / 2) {
          p.opacity -= 0.006;
        }

        // Keep inside bounds & visible
        if (p.opacity > 0 && p.y <= canvas.height + 40 && p.x >= -50 && p.x <= canvas.width + 50) {
          activeParticles++;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;

          // Wobble scale effect for a 3D spinning illusion
          const wobbleScale = Math.sin(p.wobble);

          ctx.beginPath();
          if (p.shape === 'circle') {
            ctx.ellipse(0, 0, p.radiusX * wobbleScale, p.radiusY, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.shape === 'triangle') {
            ctx.moveTo(0, -p.radiusY);
            ctx.lineTo(p.radiusX * wobbleScale, p.radiusY);
            ctx.lineTo(-p.radiusX * wobbleScale, p.radiusY);
            ctx.closePath();
            ctx.fill();
          } else if (p.shape === 'stripe') {
            ctx.fillRect(-p.radiusX * wobbleScale, -p.radiusY / 4, p.radiusX * 2 * wobbleScale, p.radiusY / 2);
          } else {
            // Square/Rectangle
            ctx.fillRect(-p.radiusX * wobbleScale, -p.radiusY, p.radiusX * 2 * wobbleScale, p.radiusY * 2);
          }
          ctx.restore();
        }
      }

      // If all particles are dead or offscreen, end the animation
      if (activeParticles === 0) {
        if (onComplete) {
          onComplete();
        }
      } else {
        animationFrameId = requestAnimationFrame(draw);
      }
    };

    // Auto terminate after 4.5 seconds to absolutely guarantee unmounting & clean recovery
    const backupTimeout = setTimeout(() => {
      if (onComplete) {
         onComplete();
      }
    }, 4500);

    // Run animation
    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(backupTimeout);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [onComplete]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-[100]"
      id="confetti-canvas"
    />
  );
}
