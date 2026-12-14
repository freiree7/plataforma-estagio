const LOGO_SIZES = {
  sm: { icon: 22, text: 'text-base', gap: 'gap-2' },
  md: { icon: 26, text: 'text-lg', gap: 'gap-2.5' },
  lg: { icon: 34, text: 'text-[22px]', gap: 'gap-3' },
}

export function VertexLogo({ theme = 'light', size = 'md', showWordmark = true }) {
  const isDark = theme === 'dark'
  const { icon: iconSize, text: textSize, gap } = LOGO_SIZES[size] || LOGO_SIZES.md

  return (
    <span className={`inline-flex items-center ${gap}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={isDark ? '#FFFFFF' : '#111111'}
        />
        <path
          d="M7.5 8.5H11.2L16 19.6L20.8 8.5H24.5L17.8 22.8H14.2L7.5 8.5Z"
          fill={isDark ? '#111111' : '#FFFFFF'}
        />
        <path
          d="M12.6 8.5H15.1L16 11L16.9 8.5H19.4L16.9 14.5H15.1L12.6 8.5Z"
          fill={isDark ? '#111111' : '#FFFFFF'}
          opacity="0.45"
        />
        <circle
          cx="16"
          cy="22.8"
          r="2.6"
          fill={isDark ? '#111111' : '#FFFFFF'}
        />
      </svg>
      {showWordmark && (
        <span
          className={[
            'font-display font-semibold tracking-[-0.02em]',
            textSize,
            isDark ? 'text-white' : 'text-ink',
          ].join(' ')}
        >
          Vertex
        </span>
      )}
    </span>
  )
}
