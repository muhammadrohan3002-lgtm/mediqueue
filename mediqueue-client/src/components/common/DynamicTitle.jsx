import { useEffect } from 'react';

export function useDynamicTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | MediQueue` : 'MediQueue – Tutor Booking System';
  }, [title]);
}
