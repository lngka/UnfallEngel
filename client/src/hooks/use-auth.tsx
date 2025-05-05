import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { z } from "zod";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// User type definition
export type User = {
  id: number;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
};

// Auth context type
type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<User, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<User, Error, RegisterData>;
  requestPasswordResetMutation: UseMutationResult<void, Error, { email: string }>;
};

// Login data schema
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginData = z.infer<typeof loginSchema>;

// Registration data schema
const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
});

export type RegisterData = z.infer<typeof registerSchema>;

// Create the context
export const AuthContext = createContext<AuthContextType | null>(null);

// Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  
  // Temporarily disable real authentication for demo purposes
  // Create a simulated user state instead of making real API calls
  const user = null;
  const error = null;
  const isLoading = false;
  
  /* Actual authentication code - commented out for demo
  const {
    data: user,
    error,
    isLoading,
  } = useQuery<User | null, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
  */

  // Login mutation (disabled for demo)
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      // For demo purposes, just simulate a successful login without making API call
      toast({
        title: "Demo Mode",
        description: "Authentication is disabled for this demo",
      });
      
      // Instead of actually logging in, return a simulated success response
      return {
        id: 1,
        username: "demo_user",
        email: "demo@example.com",
        firstName: "Demo",
        lastName: "User"
      } as User;
      
      /* Real implementation - commented out for demo
      try {
        // Validate input
        loginSchema.parse(credentials);
        const res = await apiRequest("POST", "/api/login", credentials);
        return await res.json();
      } catch (err) {
        if (err instanceof z.ZodError) {
          throw new Error(err.errors[0].message);
        }
        throw err;
      }
      */
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Demo Login", 
        description: "UI demonstration only (no actual authentication)",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Registration mutation (disabled for demo)
  const registerMutation = useMutation({
    mutationFn: async (userData: RegisterData) => {
      // For demo purposes, just simulate a successful registration
      toast({
        title: "Demo Mode",
        description: "Registration is disabled for this demo",
      });
      
      // Return a simulated user without making API call
      return {
        id: 1,
        username: userData.username || "demo_user",
        email: userData.email || "demo@example.com",
        firstName: userData.firstName || "Demo",
        lastName: userData.lastName || "User"
      } as User;
      
      /* Real implementation - commented out for demo
      try {
        // Validate input
        registerSchema.parse(userData);
        const res = await apiRequest("POST", "/api/register", userData);
        return await res.json();
      } catch (err) {
        if (err instanceof z.ZodError) {
          throw new Error(err.errors[0].message);
        }
        throw err;
      }
      */
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Demo Registration",
        description: "UI demonstration only (no actual registration)",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Logout mutation (disabled for demo)
  const logoutMutation = useMutation({
    mutationFn: async () => {
      // For demo, just simulate a logout without making API call
      toast({
        title: "Demo Mode",
        description: "Logout is disabled for this demo",
      });
      
      /* Real implementation - commented out for demo
      await apiRequest("POST", "/api/logout");
      */
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      // Also invalidate user-specific data
      queryClient.invalidateQueries({ queryKey: ["/api/user/claims"] });
      toast({
        title: "Demo Logout",
        description: "UI demonstration only (no actual logout)",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Password reset request mutation (disabled for demo)
  const requestPasswordResetMutation = useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      // For demo, just simulate a password reset without making API call
      toast({
        title: "Demo Mode",
        description: "Password reset is disabled for this demo",
      });
      
      /* Real implementation - commented out for demo
      await apiRequest("POST", "/api/request-password-reset", { email });
      */
    },
    onSuccess: () => {
      toast({
        title: "Demo Password Reset",
        description: "UI demonstration only (no actual password reset)",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Password reset request failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
        requestPasswordResetMutation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use the auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}