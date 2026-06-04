export const errorMiddleware = (err, req, res, next) => {
  console.error(`[ERROR] API Gateway Caught Exception: ${err.message}`);

  if (err.isAxiosError && !err.response) {
    return res.status(502).json({
      status: 'error',
      detail: 'AI Service is temporarily unreachable. Bad Gateway.'
    });
  }

  const statusCode = err.response?.status || 500;
  const errorDetail = err.response?.data?.detail || err.message || 'Internal Server Error';

  return res.status(statusCode).json({
    status: 'error',
    detail: errorDetail
  });
};