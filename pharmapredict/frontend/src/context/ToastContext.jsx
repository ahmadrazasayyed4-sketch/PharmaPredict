import React, { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  /**
   * addToast(message, type, options)
   * options.duration — ms before auto-dismiss (default 3500)
   * options.undoLabel — if set, shows an Undo button
   * options.onUndo — callback when Undo clicked
   */
  const addToast = useCallback((message, type = 'info', options = {}) => {
    const { duration = 3500, undoLabel, onUndo } = options
    const id = Date.now()

    let timer = setTimeout(() => removeToast(id), duration)

    setToasts(prev => [...prev, {
      id, message, type, undoLabel, onUndo,
      cancel: () => { clearTimeout(timer); removeToast(id) },
    }])
  }, [removeToast])

  const toast = {
    success:  (msg, opts)  => addToast(msg, 'success', opts),
    error:    (msg, opts)  => addToast(msg, 'error',   opts),
    warning:  (msg, opts)  => addToast(msg, 'warning', opts),
    info:     (msg, opts)  => addToast(msg, 'info',    opts),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span style={{ flex: 1 }}>{t.message}</span>
          {t.undoLabel && t.onUndo && (
            <button
              className="toast-dismiss"
              style={{ fontWeight: 700, textDecoration: 'underline', marginRight: 4 }}
              onClick={() => { t.onUndo(); t.cancel() }}
            >
              {t.undoLabel}
            </button>
          )}
          <button className="toast-dismiss" onClick={() => onRemove(t.id)}>✕</button>
        </div>
      ))}
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
