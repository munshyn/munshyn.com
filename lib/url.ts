export const isRealUrl = (v?: string): v is string => !!v && !v.trim().startsWith('TODO');
