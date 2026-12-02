import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';

interface NumericInputProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  allowDecimal?: boolean;
  ariaLabel?: string;
}

function formatIntegerID(num: number): string {
  if (!Number.isFinite(num)) return '0';
  return Math.round(num).toLocaleString('id-ID');
}

function formatDecimalID(num: number): string {
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('id-ID', {maximumFractionDigits: 2});
}

export const NumericInput: React.FC<NumericInputProps> = ({
  id,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  allowDecimal = false,
  ariaLabel,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaretRef = useRef<number | null>(null);

  const [focused, setFocused] = useState(false);
  const [textValue, setTextValue] = useState<string>(() =>
    allowDecimal ? formatDecimalID(value) : formatIntegerID(value)
  );

  // Sync external value changes when not actively typing (or when reset buttons are clicked)
  useEffect(() => {
    if (!focused) {
      setTextValue(
        allowDecimal ? formatDecimalID(value) : formatIntegerID(value)
      );
    } else if (!allowDecimal) {
      const currentDigits = textValue.replace(/\D/g, '');
      const currentNum = currentDigits === '' ? 0 : parseInt(currentDigits, 10);
      if (currentNum !== Math.round(value)) {
        setTextValue(formatIntegerID(value));
      }
    }
  }, [value, focused, allowDecimal]);

  useLayoutEffect(() => {
    if (
      focused &&
      pendingCaretRef.current !== null &&
      inputRef.current !== null
    ) {
      const pos = Math.min(
        pendingCaretRef.current,
        inputRef.current.value.length
      );
      inputRef.current.setSelectionRange(pos, pos);
      pendingCaretRef.current = null;
    }
  }, [textValue, focused]);

  const clampValue = (num: number): number => {
    let result = num;
    if (min !== undefined && result < min) result = min;
    if (max !== undefined && result > max) result = max;
    return result;
  };

  const computeCaretForDigits = (
    formatted: string,
    digitsBeforeCaret: number
  ): number => {
    if (digitsBeforeCaret <= 0) return 0;
    let seenDigits = 0;
    for (let i = 0; i < formatted.length; i++) {
      if (/\d/.test(formatted[i])) {
        seenDigits++;
        if (seenDigits === digitsBeforeCaret) {
          return i + 1;
        }
      }
    }
    return formatted.length;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (allowDecimal) return;
    const input = e.currentTarget;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;

    // If user presses Backspace right after a thousand separator dot, remove the digit before the dot
    if (
      e.key === 'Backspace' &&
      start === end &&
      start >= 2 &&
      textValue[start - 1] === '.'
    ) {
      e.preventDefault();
      const beforeDot = textValue.slice(0, start - 2);
      const afterDot = textValue.slice(start);
      const combinedDigits = (beforeDot + afterDot).replace(/\D/g, '');
      const digitsBeforeCaret = beforeDot.replace(/\D/g, '').length;

      if (combinedDigits === '') {
        setTextValue('');
        onChange(clampValue(0));
        pendingCaretRef.current = 0;
        return;
      }

      const parsed = clampValue(parseInt(combinedDigits, 10));
      const formatted = formatIntegerID(parsed);
      setTextValue(formatted);
      onChange(parsed);
      pendingCaretRef.current = computeCaretForDigits(
        formatted,
        digitsBeforeCaret
      );
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const caret = e.target.selectionStart ?? raw.length;

    if (!allowDecimal) {
      const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;
      const digits = raw.replace(/\D/g, '');

      if (digits === '') {
        setTextValue('');
        onChange(clampValue(0));
        pendingCaretRef.current = 0;
        return;
      }

      const parsed = clampValue(parseInt(digits, 10));
      const formatted = formatIntegerID(parsed);
      setTextValue(formatted);
      onChange(parsed);
      pendingCaretRef.current = computeCaretForDigits(
        formatted,
        digitsBeforeCaret
      );
      return;
    }

    // Decimal input (e.g. percentage: allow digits and one ',' or '.')
    const normalized = raw.replace(/[^0-9.,]/g, '');
    setTextValue(normalized);

    const parsedFloat = parseFloat(normalized.replace(',', '.'));
    if (!Number.isNaN(parsedFloat)) {
      onChange(clampValue(parsedFloat));
    } else if (normalized === '') {
      onChange(clampValue(0));
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    if (allowDecimal) {
      setTextValue(
        Number.isFinite(value) ? String(value).replace('.', ',') : '0'
      );
    } else {
      setTextValue(formatIntegerID(value));
    }
    // Select all on initial focus if value is 0 so typing replaces 0 cleanly
    if (value === 0) {
      requestAnimationFrame(() => {
        e.target.select();
      });
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (allowDecimal) {
      const parsed = parseFloat(textValue.replace(',', '.'));
      const finalVal = Number.isNaN(parsed)
        ? clampValue(0)
        : clampValue(parsed);
      onChange(finalVal);
      setTextValue(formatDecimalID(finalVal));
    } else {
      const digits = textValue.replace(/\D/g, '');
      const finalVal =
        digits === '' ? clampValue(0) : clampValue(parseInt(digits, 10));
      onChange(finalVal);
      setTextValue(formatIntegerID(finalVal));
    }
  };

  return (
    <div className="group flex h-12 sm:h-11 w-full min-w-0 items-center overflow-hidden rounded-xl sm:rounded-lg border border-slate-300 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all focus-within:border-teal-700 focus-within:ring-4 focus-within:ring-teal-700/10 hover:border-slate-400">
      {prefix && (
        <span className="flex h-full shrink-0 items-center border-r border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-500 select-none">
          {prefix}
        </span>
      )}
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode={allowDecimal ? 'decimal' : 'numeric'}
        value={textValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        aria-label={ariaLabel}
        className="h-full w-full min-w-0 flex-1 bg-transparent px-3 text-right font-mono text-base sm:text-[15px] font-semibold text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none"
      />
      {suffix && (
        <span className="flex h-full shrink-0 items-center border-l border-slate-200 bg-slate-50 px-2.5 sm:px-3 text-xs font-semibold text-slate-500 select-none">
          {suffix}
        </span>
      )}
    </div>
  );
};
