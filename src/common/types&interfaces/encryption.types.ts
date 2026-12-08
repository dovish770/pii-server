/**
 * Recursive type for values that can be encrypted/decrypted in objects.
 * Used by encryptObject / decryptObject.
 */
export type EncryptableValue =
  | string
  | number
  | boolean
  | null
  | EncryptableValue[]
  | { [key: string]: EncryptableValue };


export interface EncryptionProvider {
  encrypt(value: string): string;
  decrypt(value: string): string;
}
