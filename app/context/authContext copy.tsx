import { createContext, useState, type ReactNode } from "react";

type User = {
  id: string;
  fullName: string;
  username: string;
  email: string;
  image: string;
};

type IAuthContext = {
  user: User | null;
};
export const defaultProvider: IAuthContext = {
  user: null,
};

export const AuthContext = createContext<IAuthContext | undefined>(
  defaultProvider
);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  var value = {
    user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
