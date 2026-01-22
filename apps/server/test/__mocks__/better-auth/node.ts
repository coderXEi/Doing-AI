export const fromNodeHeaders = (headers: any) => headers;

export const toNodeHandler = (_auth: any) => {
  return (_req: any, res: any) => {
    if (res && typeof res.end === 'function') {
      res.statusCode = 404;
      res.end();
    }
  };
};
