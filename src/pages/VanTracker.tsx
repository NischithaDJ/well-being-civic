import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck, MapPin, Package, Activity } from "lucide-react";

export default function VanTracker() {
  const navigate = useNavigate();
  const [vans, setVans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
    fetchVans();

    // Real-time subscription
    const channel = supabase
      .channel("garbage_vans_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "garbage_vans",
        },
        () => {
          fetchVans();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) navigate("/auth");
  };

  const fetchVans = async () => {
    try {
      const { data, error } = await supabase
        .from("garbage_vans")
        .select("*")
        .order("van_id");

      if (error) throw error;
      setVans(data || []);
    } catch (error) {
      console.error("Error fetching vans:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: "default",
      inactive: "secondary",
      maintenance: "destructive",
    };
    return variants[status] || "default";
  };

  const calculateEfficiency = (wasteLoad: number, distance: number) => {
    if (distance === 0) return 0;
    return (wasteLoad / distance).toFixed(2);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Garbage Van Tracker</h1>
          <p className="text-lg text-muted-foreground">
            Live GPS tracking and efficiency monitoring
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading van data...</p>
          </div>
        ) : vans.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No garbage vans registered yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vans.map((van) => (
              <Card key={van.id} className="shadow-soft hover:shadow-elevated transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Truck className="h-5 w-5 text-primary" />
                        {van.van_id}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">Area: {van.area}</p>
                    </div>
                    <Badge variant={getStatusBadge(van.status)}>
                      {van.status.charAt(0).toUpperCase() + van.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Waste Load</span>
                      </div>
                      <span className="text-sm font-bold">{van.waste_load} kg</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Distance</span>
                      </div>
                      <span className="text-sm font-bold">{van.distance_covered} km</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Efficiency</span>
                      </div>
                      <span className="text-sm font-bold">
                        {calculateEfficiency(van.waste_load, van.distance_covered)} kg/km
                      </span>
                    </div>
                  </div>

                  {van.current_lat && van.current_lon && (
                    <div className="pt-3 border-t">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-primary mt-0.5" />
                        <div className="text-sm">
                          <p className="font-medium">Current Location</p>
                          <p className="text-muted-foreground">
                            {van.current_lat.toFixed(4)}, {van.current_lon.toFixed(4)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground">
                    Last updated: {new Date(van.last_updated).toLocaleString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}