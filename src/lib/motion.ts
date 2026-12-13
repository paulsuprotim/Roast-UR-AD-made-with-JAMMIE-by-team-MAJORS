/**
 * Motion constants aligned with design.jammie.ai/motion-and-sound.html
 */

export const JAMMIE_CURVES = {
  enter: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 0.2, 1] as const,
  spring: [0.34, 1.4, 0.64, 1] as const,
  settle: [0.32, 0.72, 0, 1] as const,
  pop: [0.34, 1.56, 0.64, 1] as const,
};

export const JAMMIE_DURATIONS = {
  enter: 0.48,
  exit: 0.32,
  spring: 0.42,
  settle: 0.5,
  pop: 0.4,
};

export const JAMMIE_STAGGER = {
  cards: 0.04,
  findings: 0.06,
  tiles: 0.03,
};

export const TOAST_POP_VARIANTS = {
  hidden: {
    opacity: 0,
    y: 24,
    rotateX: 8,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: {
      duration: JAMMIE_DURATIONS.pop,
      ease: JAMMIE_CURVES.pop,
    },
  },
};
