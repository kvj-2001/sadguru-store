import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Accessible password input with click-to-toggle visibility.
 * Best-practice UX + security:
 * - Works identically on desktop, keyboard, and mobile touchscreens
 * - Auto-hides after 10 seconds if left visible
 * - Auto-hides if the browser tab loses focus (e.g. screen sharing / switching apps)
 */
export default function PasswordInput({
  className = 'input',
  autoHideMs = 10000,
  value,
  onChange,
  ...rest
}) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!visible) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return undefined;
    }

    timerRef.current = setTimeout(() => {
      setVisible(false);
    }, autoHideMs);

    const onVisibilityChange = () => {
      if (document.hidden) setVisible(false);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [visible, autoHideMs]);

  return (
    <div className="password-field">
      <input
        {...rest}
        type={visible ? 'text' : 'password'}
        className={`${className} password-input`}
        value={value}
        onChange={onChange}
      />
      <button
        type="button"
        className="password-toggle-btn"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
