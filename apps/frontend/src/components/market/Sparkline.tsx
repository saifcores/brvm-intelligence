type SparklineProps = {
  values: number[]
  width?: number
  height?: number
  positive?: boolean
}

export function Sparkline({
  values,
  width = 72,
  height = 28,
  positive = true,
}: SparklineProps) {
  if (values.length < 2) {
    return null
  }

  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width
      const y = height - ((value - min) / range) * (height - 4) - 2
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={
          positive ? 'var(--color-up)' : 'var(--color-down)'
        }
        strokeWidth="1.5"
        points={points}
      />
    </svg>
  )
}
