export type BetterAuthOptions = {
  trustedOrigins?: string[] | ((origin: string) => boolean);
  basePath?: string;
  hooks?: Record<string, unknown>;
};

export type BetterAuthInstance = {
  api: {
    getSession: (args?: unknown) => Promise<null>;
  };
  options: BetterAuthOptions;
};

export class BetterAuthError extends Error {}

export const betterAuth = (options: BetterAuthOptions = {}): BetterAuthInstance => {
  return {
    api: {
      getSession: async () => null,
    },
    options: {
      trustedOrigins: [],
      basePath: '/api/auth',
      hooks: {},
      ...options,
    },
  };
};
