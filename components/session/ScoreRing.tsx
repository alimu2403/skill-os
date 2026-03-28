interface ScoreRingProps {
  score: number
  size?: number
}

export default function ScoreRing({ score, size = 96 }: ScoreRingProps) {
  const radius = (size / 2) * 0.83
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference
  const strokeColor = score >= 80 ? '#2D6A4F' : score >= 60 ? '#C9A84C' : '#9B2335'
  const cx = size / 2
  const cy = size / 2

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#E4E0D8" strokeWidth={size * 0.083} />
      <circle
        cx={cx} cy={cy} r={radius} fill="none"
        stroke={strokeColor} strokeWidth={size * 0.083}
        strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
        strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dashoffset 1.2s ease' }}
      />
      <text
        x={cx} y={cy} textAnchor="middle" dy="0.35em"
        style={{ fontFamily: 'Playfair Display, serif', fontSize: size * 0.21, fill: strokeColor, fontWeight: 600 }}
      >
        {score}
      </text>
    </svg>
  )
}
