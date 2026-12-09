import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function ScrollMotionLayer() {
  const progressRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cleanups: Array<() => void> = [];
    const context = gsap.context(() => {
      if (progressRef.current) {
        ScrollTrigger.create({
          trigger: document.documentElement,
          start: 0,
          end: () => ScrollTrigger.maxScroll(window),
          onUpdate: (trigger) => gsap.set(progressRef.current, { scaleX: trigger.progress }),
        });
      }

      const sections = gsap.utils.toArray<HTMLElement>('main > section').slice(1);
      sections.forEach((section) => {
        const heading = section.querySelector<HTMLElement>('h1, h2');
        if (heading) {
          gsap.fromTo(
            heading,
            { y: 34, rotateX: -7, opacity: 0, transformPerspective: 1100, transformOrigin: 'left bottom' },
            {
              y: 0,
              rotateX: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: heading,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        const cards = Array.from(
          section.querySelectorAll<HTMLElement>('.work-card, .journey-card, .beyond-card, [data-motion-card]')
        );
        cards.forEach((card) => {
          card.classList.add('motion-depth-card');
          gsap.fromTo(
            card,
            { rotateX: 7, rotateY: -4, z: -28, transformPerspective: 1200 },
            {
              rotateX: 0,
              rotateY: 0,
              z: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                end: 'top 48%',
                scrub: 0.7,
              },
            }
          );
          const move = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;
            const rect = card.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            gsap.to(card, {
              rotateX: -y * 5,
              rotateY: x * 6,
              z: 8,
              transformPerspective: 1100,
              duration: 0.42,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          };
          const reset = () =>
            gsap.to(card, {
              rotateX: 0,
              rotateY: 0,
              z: 0,
              duration: 0.65,
              ease: 'power3.out',
              overwrite: 'auto',
            });

          card.addEventListener('pointermove', move);
          card.addEventListener('pointerleave', reset);
          cleanups.push(() => {
            card.removeEventListener('pointermove', move);
            card.removeEventListener('pointerleave', reset);
            card.classList.remove('motion-depth-card');
            gsap.killTweensOf(card);
          });
        });
      });
    }, rootRef);

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      context.revert();
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-1">
      <div className="scroll-progress-track absolute inset-0" />
      <div ref={progressRef} className="scroll-progress-value absolute inset-0 origin-left scale-x-0" />
    </div>
  );
}
