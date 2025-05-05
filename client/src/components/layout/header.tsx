import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ShieldPlus, Menu, X, LogOut, User, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Header() {
  const { user, logoutMutation } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  
  // Check if we're on the homepage or a public page
  const isPublicPage = location === "/" || location === "/auth" || location === "/claim-wizard";
  const isHomePage = location === "/";
  
  // Handle logout
  const handleLogout = () => {
    logoutMutation.mutate();
  };
  
  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-100 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary text-white p-1.5 rounded-lg">
            <ShieldPlus className="w-5 h-5" />
          </div>
          <span className="text-primary text-2xl font-bold tracking-tight">UnfallEngel</span>
        </Link>
        
        {/* Desktop menu */}
        <nav className="hidden md:block">
          <ul className="flex gap-8">
            {isPublicPage ? (
              // Public navigation items
              <>
                {location === "/" && (
                  <>
                    <li>
                      <Link href="#wie-es-funktioniert" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                        Wie es funktioniert
                      </Link>
                    </li>
                    <li>
                      <Link href="#faq" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                        FAQ
                      </Link>
                    </li>
                    <li>
                      <Link href="#kontakt" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                        Kontakt
                      </Link>
                    </li>
                  </>
                )}
                
                {location === "/claim-wizard" && user && (
                  <li>
                    <Link href="/dashboard" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                      Zurück zum Dashboard
                    </Link>
                  </li>
                )}
              </>
            ) : (
              // Authenticated navigation items
              <>
                <li>
                  <Link href="/dashboard" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/claim-wizard" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                    Neuen Fall erstellen
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
        
        <div className="flex items-center gap-4">
          {/* Authentication buttons or user dropdown */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 hidden md:flex">
                  <User className="h-4 w-4" />
                  <span>{user.firstName || user.username}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mein Konto</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 cursor-pointer">
                  <LogOut className="h-4 w-4" />
                  <span>Abmelden</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              {location === "/" && (
                <Button
                  variant="outline"
                  asChild
                  className="hidden md:block"
                >
                  <Link href="/auth">Anmelden</Link>
                </Button>
              )}
            </>
          )}
          
          {/* CTA Button */}
          {location === "/" ? (
            <>
              <Button
                asChild
                className="hidden md:block bg-accent hover:bg-accent/90 text-white shadow-lg shadow-accent/20 transition-all duration-300 hover:translate-y-[-2px]"
              >
                <Link href="/claim-wizard">Anspruch prüfen</Link>
              </Button>
              
              {!user && (
                <Button
                  asChild
                  variant="secondary"
                  className="hidden md:block ml-2"
                >
                  <Link href="/auth">Zur App</Link>
                </Button>
              )}
              
              {user && (
                <Button
                  asChild
                  variant="secondary"
                  className="hidden md:block ml-2"
                >
                  <Link href="/dashboard">Zur App</Link>
                </Button>
              )}
            </>
          ) : null}
          
          {/* Mobile menu button */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden"
            onClick={toggleMobileMenu}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 py-4">
          <nav className="container mx-auto px-6">
            <ul className="flex flex-col gap-4">
              {isPublicPage ? (
                // Public navigation items
                <>
                  {location === "/" && (
                    <>
                      <li>
                        <Link 
                          href="#wie-es-funktioniert" 
                          className="text-slate-700 hover:text-primary font-medium block py-2"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Wie es funktioniert
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="#faq" 
                          className="text-slate-700 hover:text-primary font-medium block py-2"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          FAQ
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="#kontakt" 
                          className="text-slate-700 hover:text-primary font-medium block py-2"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Kontakt
                        </Link>
                      </li>
                    </>
                  )}
                  
                  {location === "/claim-wizard" && user && (
                    <li>
                      <Link 
                        href="/dashboard" 
                        className="text-slate-700 hover:text-primary font-medium block py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Zurück zum Dashboard
                      </Link>
                    </li>
                  )}
                  
                  <li className="border-t border-slate-100 pt-4 mt-2">
                    {user ? (
                      <>
                        <Link 
                          href="/dashboard" 
                          className="text-primary font-medium block py-2"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Dashboard
                        </Link>
                        <Button 
                          variant="ghost" 
                          className="w-full justify-start px-0 text-red-600 hover:text-red-700 font-medium"
                          onClick={() => {
                            handleLogout();
                            setMobileMenuOpen(false);
                          }}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Abmelden
                        </Button>
                      </>
                    ) : (
                      <>
                        <Link 
                          href="/auth" 
                          className="text-primary font-medium block py-2"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Anmelden
                        </Link>
                        <Link 
                          href="/claim-wizard" 
                          className="text-accent font-medium block py-2"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Anspruch prüfen
                        </Link>
                      </>
                    )}
                  </li>
                </>
              ) : (
                // Authenticated navigation items
                <>
                  <li>
                    <Link 
                      href="/dashboard" 
                      className="text-slate-700 hover:text-primary font-medium block py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href="/claim-wizard" 
                      className="text-slate-700 hover:text-primary font-medium block py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Neuen Fall erstellen
                    </Link>
                  </li>
                  <li className="border-t border-slate-100 pt-4 mt-2">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start px-0 text-red-600 hover:text-red-700 font-medium"
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Abmelden
                    </Button>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
