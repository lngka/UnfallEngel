import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn } from "@/lib/queryClient";
import { Loader2, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { useLocation } from "wouter";

// Dashboard page for viewing all claims
export default function DashboardPage() {
  const { user, logoutMutation } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();

  // Fetch user claims
  const { data: claims = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/user/claims"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!user,
  });

  // Handle logout
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  // Handle creating a new claim
  const handleNewClaim = () => {
    setLocation("/claim-wizard");
  };

  // Handle clicking on a claim to view details
  const handleViewClaim = (id: number) => {
    setLocation(`/case-status/${id}`);
  };

  // Filter claims based on search query
  const filteredClaims = claims.filter((claim: any) => 
    claim.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (claim.accidentLocation && claim.accidentLocation.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Get status color based on claim status
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "neu":
      case "offen":
        return "bg-blue-100 text-blue-800";
      case "in bearbeitung":
      case "anwalt zugewiesen":
        return "bg-yellow-100 text-yellow-800";
      case "abgeschlossen":
        return "bg-green-100 text-green-800";
      case "abgelehnt":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">UnfallRescue Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">
              Welcome, {user?.firstName || user?.username}!
            </span>
            <Button variant="outline" onClick={handleLogout} disabled={logoutMutation.isPending}>
              {logoutMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Logging out...
                </>
              ) : (
                "Log out"
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Meine Fälle</h2>
          <Button onClick={handleNewClaim}>
            <Plus className="mr-2 h-4 w-4" />
            Neuen Fall erstellen
          </Button>
        </div>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            className="pl-10"
            placeholder="Nach Fallnummer, Status oder Ort suchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredClaims.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-500 mb-4">Keine Fälle gefunden.</p>
            <Button onClick={handleNewClaim}>
              <Plus className="mr-2 h-4 w-4" />
              Ersten Fall erstellen
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClaims.map((claim: any) => (
            <Card 
              key={claim.id} 
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleViewClaim(claim.id)}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">Fall #{claim.caseNumber}</CardTitle>
                  <Badge className={getStatusColor(claim.status)}>
                    {claim.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium text-gray-500">
                      Unfalldatum:
                    </span>{" "}
                    <span>{formatDate(new Date(claim.accidentDate))}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">
                      Unfallort:
                    </span>{" "}
                    <span>{claim.accidentLocation || "Nicht angegeben"}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">
                      Letzte Aktualisierung:
                    </span>{" "}
                    <span>{formatDate(new Date(claim.lastUpdated))}</span>
                  </div>
                  <div className="pt-2">
                    <Button 
                      variant="secondary" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewClaim(claim.id);
                      }}
                    >
                      Details anzeigen
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}