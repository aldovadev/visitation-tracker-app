export interface Login {
  email: string;
  password: string;
}

export interface UserInfo {
  companyName: string;
  companyId?: string;
  email: string;
  userRole: string;
  id: string;
}

export interface DecodedToken {
  iat: number;
  exp: number;
  userInfo: UserInfo;
}
