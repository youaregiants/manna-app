import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    isPremium?: boolean;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      isPremium?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    isPremium?: boolean;
  }
}
