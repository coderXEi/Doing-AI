export const createAdapterFactory = (_options: any) => {
  return (_adapterOptions?: any) => ({
    options: _options?.config ?? {},
  });
};
