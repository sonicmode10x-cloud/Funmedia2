import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { SITE_CONFIG } from '../data/site';

export function LogoIntro() {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (shouldReduceMotion || typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem('fm_intro_seen') !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem('fm_intro_seen', '1');
    } catch {
      // Ignore storage access errors
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#090909]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center px-6"
          >
            <img
              src={SITE_CONFIG.logoUrl}
              alt="Funmedia Marketing Agency"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-24 w-auto select-none object-contain sm:h-32"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
