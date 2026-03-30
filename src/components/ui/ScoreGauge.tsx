"use client";

import { motion } from "framer-motion";

interface ScoreGaugeProps {
  score: number;
  size?: number;
  color: string;
}

export function ScoreGauge({ score, size = 80, color }: ScoreGaugeProps) {
  const radius = (size - 8) / 2;
  const circumference = Math.PI * radius;
  const progress = (score / 10) * circumference;
  const strokeColor =
    score < 4 ? "#ef4444" : score <= 6 ? "#f59e0b" : "#10b981";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size / 2 + 20 }}>
      <svg width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`}>
        <path
          d={`M 4 ${size / 2 + 4} A ${radius} ${radius} 0 0 1 ${size - 4} ${size / 2 + 4}`}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <motion.path
          d={`M 4 ${size / 2 + 4} A ${radius} ${radius} 0 0 1 ${size - 4} ${size / 2 + 4}`}
          fill="none"
          stroke={strokeColor}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - progress }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        />
      </svg>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
        <motion.span
          className="font-mono text-2xl font-bold"
          style={{ color: strokeColor }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {score}
        </motion.span>
      </div>
    </div>
  );
}
