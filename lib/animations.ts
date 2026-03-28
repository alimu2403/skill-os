export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
}

export const scaleUp = {
  initial: { opacity: 0, scale: 0.93 },
  animate: { opacity: 1, scale: 1 },
  transition: { type: 'spring' as const, stiffness: 300, damping: 25 },
}

export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08 } },
}
