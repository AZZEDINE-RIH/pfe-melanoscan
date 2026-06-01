import { useCallback, useEffect, useState } from 'react';
import { fetchHealth } from '../services/api';

export function useHealthCheck() {
  const [apiStatus, setApiStatus] = useState('checking');

  const checkHealth = useCallback(async () => {
    setApiStatus('checking');
    try {
      const data = await fetchHealth();
      if (data.status === 'operational' && data.model_healthy !== false) {
        setApiStatus('online');
      } else if (data.model_loaded) {
        setApiStatus('degraded');
      } else {
        setApiStatus('offline');
      }
    } catch {
      setApiStatus('offline');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return { apiStatus, checkHealth };
}
