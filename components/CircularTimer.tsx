"use client"

interface CircularTimerProps {
  totalSeconds: number
  remainingSeconds: number
  size?: number
  strokeWidth?: number
}

export default function CircularTimer({ 
  totalSeconds, 
  remainingSeconds, 
  size = 60,
  strokeWidth = 4 
}: CircularTimerProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const progress = remainingSeconds / totalSeconds
  const offset = circumference * (1 - progress)

  return (
    <div className="fixed top-4 right-4 z-40">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e5e5e5"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#9ca3af"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
      </div>
    </div>
  )
}

