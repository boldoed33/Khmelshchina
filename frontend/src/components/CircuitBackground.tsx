import React from "react";
import { motion } from "framer-motion";

export const CircuitBackground: React.FC<{ ocMode?: boolean }> = ({
  ocMode = false,
}) => {
  const rows = Array.from({ length: 8 }, (_, i) => i * 3 + 2);
  const cols = Array.from({ length: 8 }, (_, i) => i * 5 + 3);
  const speedMultiplier = ocMode ? 4.5 : 1;

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden z-0 transition-opacity duration-500 ${ocMode ? "opacity-100" : "opacity-70"}`}
    >
      {rows.map((row, idx) => {
        const isReverse = idx % 2 === 1;
        return (
          <motion.div
            key={`h-${row}-${ocMode}`}
            style={{ top: `${row * 40}px` }}
            initial={{ x: isReverse ? "100vw" : "-250px" }}
            animate={{ x: isReverse ? "-250px" : "100vw" }}
            transition={{
              duration: (5 + (idx % 3) * 1.2) / speedMultiplier,
              repeat: Infinity,
              delay: ocMode ? (idx % 3) * 0.2 : idx * 1.1,
              ease: "linear",
            }}
            className={`absolute left-0 rounded-full bg-gradient-to-r from-transparent via-[#76B900] to-transparent ${
              ocMode
                ? "h-[3px] w-64 shadow-[0_0_25px_#76B900]"
                : "h-[2px] w-44 shadow-[0_0_12px_#76B900]"
            }`}
          />
        );
      })}

      {cols.map((col, idx) => {
        const isReverse = idx % 2 === 0;
        return (
          <motion.div
            key={`v-${col}-${ocMode}`}
            style={{ left: `${col * 40}px` }}
            initial={{ y: isReverse ? "100vh" : "-250px" }}
            animate={{ y: isReverse ? "-250px" : "100vh" }}
            transition={{
              duration: (6 + (idx % 3) * 1.3) / speedMultiplier,
              repeat: Infinity,
              delay: ocMode ? (idx % 3) * 0.25 : idx * 1.0,
              ease: "linear",
            }}
            className={`absolute top-0 rounded-full bg-gradient-to-b from-transparent via-[#76B900] to-transparent ${
              ocMode
                ? "w-[3px] h-64 shadow-[0_0_25px_#76B900]"
                : "w-[2px] h-44 shadow-[0_0_12px_#76B900]"
            }`}
          />
        );
      })}
    </div>
  );
};
