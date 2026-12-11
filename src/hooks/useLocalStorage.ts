import { useState } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((previous: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((previous: T) => T)) => {
    setStoredValue((previous) => {
      const nextValue =
        typeof value === 'function'
          ? (value as (previous: T) => T)(previous)
          : value;

      try {
        localStorage.setItem(key, JSON.stringify(nextValue));
      } catch (error) {
        console.error('Could not save to local storage:', error);
      }

      return nextValue;
    });
  };

  return [storedValue, setValue];
}