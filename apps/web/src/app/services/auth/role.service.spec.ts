import { RoleService } from './role.service';

describe('RoleService', () => {
  let service: RoleService;

  const fakeUserInfo = {
    companyName: 'ACME',
    companyId: 'c1',
    email: 'admin@acme.com',
    userRole: 'Admin',
    id: 'u1',
  };

  function makeToken(userInfo: object): string {
    const payload = { iat: 0, exp: 9999999999, userInfo };
    return `h.${btoa(JSON.stringify(payload))}.s`;
  }

  beforeEach(() => {
    localStorage.clear();
    service = new RoleService();
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getDecodedToken', () => {
    it('should decode a valid JWT payload', () => {
      localStorage.setItem('token', makeToken(fakeUserInfo));
      const decoded = service.getDecodedToken();
      expect(decoded.userInfo).toEqual(fakeUserInfo);
      expect(decoded.exp).toBe(9999999999);
    });

    it('should throw on missing token', () => {
      expect(() => service.getDecodedToken()).toThrow();
    });
  });

  describe('getUserInfo', () => {
    it('should return userInfo from token', () => {
      localStorage.setItem('token', makeToken(fakeUserInfo));
      expect(service.getUserInfo()).toEqual(fakeUserInfo);
    });
  });

  describe('hasRequiredRole', () => {
    it('should match single string role', () => {
      expect(service.hasRequiredRole('Admin', 'Admin')).toBe(true);
      expect(service.hasRequiredRole('User', 'Admin')).toBe(false);
    });

    it('should match role in array', () => {
      expect(service.hasRequiredRole('Admin', ['Admin', 'SuperAdmin'])).toBe(true);
      expect(service.hasRequiredRole('User', ['Admin', 'SuperAdmin'])).toBe(false);
    });
  });

  describe('getUserRole', () => {
    it('should return the role from token', () => {
      localStorage.setItem('token', makeToken(fakeUserInfo));
      expect(service.getUserRole()).toBe('Admin');
    });
  });

  describe('isAdmin', () => {
    it('should return true for Admin role', () => {
      localStorage.setItem('token', makeToken(fakeUserInfo));
      expect(service.isAdmin()).toBe(true);
    });

    it('should return false for non-Admin role', () => {
      localStorage.setItem('token', makeToken({ ...fakeUserInfo, userRole: 'User' }));
      expect(service.isAdmin()).toBe(false);
    });
  });
});
