interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}

export function Sparkline({ 
  data, 
  width = 300, 
  height = 48, 
  color = "hsl(var(--primary))",
  className = ""
}: SparklineProps) {
  if (!data || data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const fillPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <div className={`relative ${className}`} style={{ width, height }}>
      <svg width={width} height={height} className="w-full h-full">
        {/* Fill area */}
        <polygon
          points={fillPoints}
          fill={color}
          fillOpacity="0.2"
          className="transition-all duration-300"
        />
        {/* Line */}
        <polyline
          points={points}
          stroke={color}
          strokeWidth="2"
          fill="none"
          className="transition-all duration-300"
        />
      </svg>
    </div>
  );
}
