import { 
  users, type User, type InsertUser,
  claims, type Claim, type UpdateClaim
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Claims methods
  createClaim(claim: any): Promise<Claim>;
  getClaim(id: number): Promise<Claim | undefined>;
  getClaimByNumber(caseNumber: string): Promise<Claim | undefined>;
  getClaimsByUserId(userId: number): Promise<Claim[]>;
  updateClaim(id: number, updates: Partial<UpdateClaim>): Promise<Claim>;
  deleteClaim(id: number): Promise<boolean>;
  updateClaimStatus(id: number, status: string, event: { title: string; date: string; description: string }): Promise<Claim>;
  addClaimEvent(id: number, event: { title: string; date: string; description: string }): Promise<Claim>;
  
  // Session store for auth
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private claims: Map<number, Claim>;
  userCurrentId: number;
  claimCurrentId: number;

  constructor() {
    this.users = new Map();
    this.claims = new Map();
    this.userCurrentId = 1;
    this.claimCurrentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userCurrentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  async createClaim(claim: any): Promise<Claim> {
    const id = this.claimCurrentId++;
    const newClaim: Claim = { 
      ...claim, 
      id, 
      lastUpdated: new Date().toISOString()
    };
    this.claims.set(id, newClaim);
    return newClaim;
  }
  
  async getClaim(id: number): Promise<Claim | undefined> {
    return this.claims.get(id);
  }
  
  async updateClaimStatus(id: number, status: string, event: { title: string; date: string; description: string }): Promise<Claim> {
    const claim = this.claims.get(id);
    if (!claim) {
      throw new Error(`Claim with id ${id} not found`);
    }
    
    const updatedClaim: Claim = {
      ...claim,
      status,
      lastUpdated: new Date().toISOString(),
      events: [...claim.events, event]
    };
    
    this.claims.set(id, updatedClaim);
    return updatedClaim;
  }
  
  async addClaimEvent(id: number, event: { title: string; date: string; description: string }): Promise<Claim> {
    const claim = this.claims.get(id);
    if (!claim) {
      throw new Error(`Claim with id ${id} not found`);
    }
    
    const updatedClaim: Claim = {
      ...claim,
      lastUpdated: new Date().toISOString(),
      events: [...claim.events, event]
    };
    
    this.claims.set(id, updatedClaim);
    return updatedClaim;
  }
}

export const storage = new MemStorage();
