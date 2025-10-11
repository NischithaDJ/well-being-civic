import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Trash2, Truck, Award, TrendingUp, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingReports: 0,
    fullBins: 0,
    activeVans: 0,
    userPoints: 0,
  });

  useEffect(() => {
    checkUser();
    fetchStats();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }
    setUser(user);
  };

  const fetchStats = async () => {
    try {
      const [reportsRes, binsRes, vansRes, pointsRes] = await Promise.all([
        supabase.from("waste_reports").select("*", { count: "exact" }),
        supabase.from("iot_bins").select("*").gte("fill_level", 80),
        supabase.from("garbage_vans").select("*").eq("status", "active"),
        supabase.from("eco_points").select("points").eq("user_id", (await supabase.auth.getUser()).data.user?.id || ""),
      ]);

      const pendingCount = reportsRes.data?.filter(r => r.status === "pending").length || 0;

      setStats({
        totalReports: reportsRes.count || 0,
        pendingReports: pendingCount,
        fullBins: binsRes.data?.length || 0,
        activeVans: vansRes.data?.length || 0,
        userPoints: pointsRes.data?.[0]?.points || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      toast.error("Failed to load dashboard data");
    }
  };

  const statCards = [
    {
      title: "Total Reports",
      value: stats.totalReports,
      icon: <MapPin className="h-6 w-6 text-primary" />,
      link: "/report",
    },
    {
      title: "Pending Reports",
      value: stats.pendingReports,
      icon: <AlertTriangle className="h-6 w-6 text-destructive" />,
      link: "/report",
    },
    {
      title: "Full Bins",
      value: stats.fullBins,
      icon: <Trash2 className="h-6 w-6 text-accent" />,
      link: "/iot",
    },
    {
      title: "Active Vans",
      value: stats.activeVans,
      icon: <Truck className="h-6 w-6 text-primary" />,
      link: "/vans",
    },
    {
      title: "My EcoPoints",
      value: stats.userPoints,
      icon: <Award className="h-6 w-6 text-primary" />,
      link: "/rewards",
    },
    {
      title: "Analytics",
      value: "View",
      icon: <TrendingUp className="h-6 w-6 text-accent" />,
      link: "/analytics",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Smart Waste Management</h1>
          <p className="text-lg text-muted-foreground">
            Monitor, report, and improve urban cleanliness
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          {statCards.map((stat, index) => (
            <Card
              key={index}
              className="hover:shadow-elevated transition-all duration-300 cursor-pointer"
              onClick={() => navigate(stat.link)}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                {stat.icon}
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => navigate("/report")}
                className="w-full justify-start"
                size="lg"
              >
                <MapPin className="mr-2 h-5 w-5" />
                Report Waste Issue
              </Button>
              <Button
                onClick={() => navigate("/iot")}
                variant="outline"
                className="w-full justify-start"
                size="lg"
              >
                <Trash2 className="mr-2 h-5 w-5" />
                Check Bin Status
              </Button>
              <Button
                onClick={() => navigate("/vans")}
                variant="outline"
                className="w-full justify-start"
                size="lg"
              >
                <Truck className="mr-2 h-5 w-5" />
                Track Garbage Vans
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">
                Your recent reports and activities will appear here. Start by reporting your first
                waste issue!
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}