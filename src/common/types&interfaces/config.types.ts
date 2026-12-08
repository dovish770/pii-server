import { CONFIG_KEYS } from "@constants/general.constants";

export type ConfigKey = typeof CONFIG_KEYS[keyof typeof CONFIG_KEYS];

export interface AppConfig {
  ENVIRONMENT: string;
  ALLOWED_ORIGIN: string;
  ALLOWED_IP?: string;
  API_AUTH_TOKEN: string;
  ELASTIC_URL: string;
  ELASTIC_API_KEY: string;
  REQUESTLY_INDEX: string;
  ENCRYPTION_KEY: string;
  HASH_KEY: string;
  DATABASE_URL: string
  PORT: number;
}
