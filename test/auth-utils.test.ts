import { hashPassword, verifyPassword, generateAccessToken, generateRefreshToken, verifyToken } from '../src/lib/auth';

describe('Auth Utils', () => {
  it('should hash and verify password', async () => {
    const password = 'password123';
    const hash = await hashPassword(password);
    const isValid = await verifyPassword(password, hash);
    expect(isValid).toBe(true);
  });

  it('should generate and verify JWT', () => {
    const token = generateAccessToken('user123', ['USER']);
    const payload = verifyToken(token);
    expect(payload.userId).toBe('user123');
    expect(payload.roles).toEqual(['USER']);
  });

  it('should generate refresh token', () => {
    const token = generateRefreshToken();
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);
  });
});