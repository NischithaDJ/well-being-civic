import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trash2, MapPin, Clock } from "lucide-react";

export default function IoTBins() {
  const navigate = useNavigate();
  const [bins, setBins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
    fetchBins();

    // Real-time subscription
    const channel = supabase
      .channel("iot_bins_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "iot_bins",
        },
        () => {
          fetchBins();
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

  const fetchBins = async () => {
    try {
      const { data, error } = await supabase
        .from("iot_bins")
        .select("*")
        .order("fill_level", { ascending: false });

      if (error) throw error;
      setBins(data || []);
    } catch (error) {
      console.error("Error fetching bins:", error);
    } finally {
      setLoading(false);
    }
  };

  const getBinStatus = (fillLevel: number) => {
    if (fillLevel >= 80) return { color: "destructive", label: "Full" };
    if (fillLevel >= 50) return { color: "default", label: "Medium" };
    return { color: "secondary", label: "Low" };
  };

  const getProgressColor = (fillLevel: number) => {
    if (fillLevel >= 80) return "bg-destructive";
    if (fillLevel >= 50) return "bg-yellow-500";
    return "bg-primary";
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">IoT Bin Monitoring</h1>
          <p className="text-lg text-muted-foreground">
            Real-time dustbin fill level tracking via Arduino & Bluetooth
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading bin data...</p>
          </div>
        ) : bins.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Trash2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No IoT bins registered yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {bins.map((bin) => {
              const status = getBinStatus(bin.fill_level);
              const progressColor = getProgressColor(bin.fill_level);

              return (
                <Card key={bin.id} className="shadow-soft hover:shadow-elevated transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Trash2 className="h-5 w-5 text-primary" />
                          {bin.bin_id}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">{bin.location_name}</p>
                      </div>
                      <Badge variant={status.color as any}>{status.label}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Fill Level</span>
                        <span className="text-sm font-bold">{bin.fill_level}%</span>
                      </div>
                      <Progress value={bin.fill_level} className={progressColor} />
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <span className="text-muted-foreground">
                          {bin.location_lat?.toFixed(4)}, {bin.location_lon?.toFixed(4)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          Updated: {new Date(bin.last_updated).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}