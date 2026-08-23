import React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle({ className = '', showLabel = false }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      className={`theme-toggle-btn ${isDark ? 'dark' : 'light'} ${className}`}
      onClick={toggleTheme}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-label="Toggle theme"
    >
      <span className="theme-toggle-track">
        <span className="theme-toggle-thumb">
          {isDark ? <Moon size={11} /> : <Sun size={11} />}
        </span>
      </span>
      {showLabel && (
        <span className="theme-toggle-label">{isDark ? 'Dark' : 'Light'}</span>
      )}
    </button>
  )
}
