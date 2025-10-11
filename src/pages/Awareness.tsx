import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Leaf, Recycle, Droplets } from "lucide-react";

export default function Awareness() {
  const navigate = useNavigate();
  const [tips, setTips] = useState<any[]>([]);

  useEffect(() => {
    checkUser();
    fetchTips();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) navigate("/auth");
  };

  const fetchTips = async () => {
    try {
      const { data, error } = await supabase
        .from("civic_tips")
        .select("*")
        .order("published_date", { ascending: false });

      if (error) throw error;

      if (!data || data.length === 0) {
        // Insert default tips if none exist
        await insertDefaultTips();
        fetchTips();
      } else {
        setTips(data);
      }
    } catch (error) {
      console.error("Error fetching tips:", error);
    }
  };

  const insertDefaultTips = async () => {
    const defaultTips = [
      {
        title: "Segregate Waste at Source",
        content: "Always separate wet waste (organic) from dry waste (recyclable) and hazardous waste. This makes recycling easier and more efficient.",
        category: "recycling",
      },
      {
        title: "Reduce Plastic Usage",
        content: "Carry reusable bags, bottles, and containers. Avoid single-use plastics whenever possible to reduce environmental impact.",
        category: "sustainability",
      },
      {
        title: "Compost Organic Waste",
        content: "Convert your kitchen waste into nutrient-rich compost for plants. This reduces landfill burden and creates valuable fertilizer.",
        category: "composting",
      },
      {
        title: "Report Waste Dumping",
        content: "If you see illegal waste dumping, report it immediately through our platform. Your vigilance keeps our city clean.",
        category: "reporting",
      },
      {
        title: "Water Conservation Tip",
        content: "Fix leaking taps immediately and use water efficiently. Every drop saved contributes to a sustainable future.",
        category: "conservation",
      },
      {
        title: "E-Waste Management",
        content: "Never throw electronic devices in regular trash. Use designated e-waste collection centers to ensure proper recycling.",
        category: "recycling",
      },
    ];

    await supabase.from("civic_tips").insert(defaultTips);
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, any> = {
      recycling: <Recycle className="h-5 w-5" />,
      sustainability: <Leaf className="h-5 w-5" />,
      composting: <Leaf className="h-5 w-5" />,
      reporting: <Lightbulb className="h-5 w-5" />,
      conservation: <Droplets className="h-5 w-5" />,
    };
    return icons[category] || <Lightbulb className="h-5 w-5" />;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      recycling: "bg-primary/10 text-primary",
      sustainability: "bg-accent/10 text-accent",
      composting: "bg-green-100 text-green-700",
      reporting: "bg-blue-100 text-blue-700",
      conservation: "bg-cyan-100 text-cyan-700",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Civic Awareness</h1>
          <p className="text-lg text-muted-foreground">
            Daily eco-tips and environmental news to make a difference
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tips.map((tip) => (
            <Card key={tip.id} className="shadow-soft hover:shadow-elevated transition-all">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className={`p-2 rounded-lg ${getCategoryColor(tip.category)}`}>
                    {getCategoryIcon(tip.category)}
                  </div>
                  <Badge variant="secondary">
                    {tip.category.charAt(0).toUpperCase() + tip.category.slice(1)}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{tip.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm leading-relaxed">{tip.content}</p>
                <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
                  Published: {new Date(tip.published_date).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {tips.length === 0 && (
          <Card className="shadow-soft">
            <CardContent className="py-12 text-center">
              <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No tips available yet. Check back soon!</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}