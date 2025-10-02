interface GaugeProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Gauge({ 
  value, 
  max = 100, 
  size = 120, 
  strokeWidth = 8,
  className = ""
}: GaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = Math.min(value / max, 1);
  const strokeDasharray = `${percentage * circumference} ${circumference}`;
  
  // Determine color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return "var(--score-green)";
    if (score >= 50) return "var(--score-amber)";
    return "var(--score-red)";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 65) return "Good";
    if (score >= 50) return "Fair";
    return "Poor";
  };

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getScoreColor(value)}
          strokeWidth={strokeWidth}
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-foreground" data-testid="gauge-value">
            {Math.round(value)}
          </div>
          <div className="text-xs text-muted-foreground" data-testid="gauge-label">
            {getScoreLabel(value)}
          </div>
        </div>
      </div>
    </div>
  );
}
