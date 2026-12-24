import { useContext } from 'react';
import { ComplaintContext } from '../context/ComplaintContext';

/**
 * Custom hook to access shared CleanConnect complaint state.
 */
export function useComplaints() {
  const context = useContext(ComplaintContext);
  if (!context) {
    throw new Error('useComplaints must be used inside a ComplaintProvider.');
  }
  return context;
}
