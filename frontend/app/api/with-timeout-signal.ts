export function withTimeoutSignal(timeoutMs: number, signal?: AbortSignal): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  if (!signal) return timeoutSignal;

  if (typeof AbortSignal.any === 'function') {
    return AbortSignal.any([signal, timeoutSignal]);
  }

  const controller = new AbortController();

  const forward = (source: AbortSignal) => () => controller.abort(source.reason);
  const onUserAbort = forward(signal);
  const onTimeout = forward(timeoutSignal);

  if (signal.aborted) {
    controller.abort(signal.reason);
    return controller.signal;
  }

  signal.addEventListener('abort', onUserAbort, { once: true });
  timeoutSignal.addEventListener('abort', onTimeout, { once: true });

  controller.signal.addEventListener(
    'abort',
    () => {
      signal.removeEventListener('abort', onUserAbort);
      timeoutSignal.removeEventListener('abort', onTimeout);
    },
    { once: true }
  );

  return controller.signal;
}
