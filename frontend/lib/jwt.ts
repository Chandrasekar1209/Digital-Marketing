import jwt from 'jsonwebtoken';

const JWT_SECRET: string = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface TokenPayload {
  userId: string;
  tenantId: string;
  email: string;
  role: string;
}

/**
 * Sign a JWT token
 * @param payload - Token payload containing user information
 * @param expiresIn - Token expiration time (default: 24h)
 * @returns Signed JWT token
 */
export function signToken(
  payload: TokenPayload,
  expiresIn: string | number = '24h'
): string {
  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn,
    algorithm: 'HS256',
  } as jwt.SignOptions);
  return token;
}

/**
 * Verify and decode a JWT token
 * @param token - JWT token to verify
 * @returns Decoded token payload or null if invalid
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * Decode a JWT token without verification (for inspection)
 * @param token - JWT token to decode
 * @returns Decoded token payload or null if invalid
 */
export function decodeToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.decode(token) as TokenPayload | null;
    return decoded;
  } catch (error) {
    console.error('Token decode failed:', error);
    return null;
  }
}
