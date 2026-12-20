// Utility to disable console in production
const disableConsole = () => {
  if (process.env.NODE_ENV === 'production' || process.env.REACT_APP_DISABLE_CONSOLE === 'true') {
    const noop = () => {};
    
    // Save original console methods
    const originalConsole = {
      log: console.log,
      info: console.info,
      warn: console.warn,
      error: console.error,
      debug: console.debug,
      trace: console.trace,
      table: console.table,
      group: console.group,
      groupEnd: console.groupEnd,
      time: console.time,
      timeEnd: console.timeEnd,
      count: console.count,
      clear: console.clear,
    };

    // Override console methods
    Object.keys(originalConsole).forEach((method) => {
      console[method] = noop;
    });

    // Only keep error logging in production if needed
    // console.error = originalConsole.error;

    // Store original methods for potential restoration
    window._originalConsole = originalConsole;
  }
};

export const enableConsole = () => {
  if (window._originalConsole) {
    Object.keys(window._originalConsole).forEach((method) => {
      console[method] = window._originalConsole[method];
    });
  }
};

export default disableConsole;