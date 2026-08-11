import bcrypt from "bcryptjs";

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  criteria: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasSymbol: boolean;
  };
}

export function validatePassword(password: string): PasswordValidationResult {
  const criteria = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasSymbol: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password),
  };

  const errors: string[] = [];
  if (!criteria.minLength) {
    errors.push("Password must be at least 8 characters long.");
  }
  if (!criteria.hasUppercase) {
    errors.push("Password must contain at least 1 uppercase letter (A-Z).");
  }
  if (!criteria.hasLowercase) {
    errors.push("Password must contain at least 1 lowercase letter (a-z).");
  }
  if (!criteria.hasSymbol) {
    errors.push("Password must contain at least 1 special character/symbol (!@#$%^&*).");
  }

  const isValid =
    criteria.minLength &&
    criteria.hasUppercase &&
    criteria.hasLowercase &&
    criteria.hasSymbol;

  return { isValid, errors, criteria };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(
  plainText: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}
