import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { MapPin, Camera, Send } from "lucide-react";

export default function WasteReport() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location_address: "",
    location_lat: null as number | null,
    location_lon: null as number | null,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    checkUser();
    getLocation();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }
    setUser(user);
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            location_lat: position.coords.latitude,
            location_lon: position.coords.longitude,
          }));
          toast.success("Location detected automatically");
        },
        (error) => {
          console.error("Error getting location:", error);
          toast.error("Could not detect location. Please enter address manually.");
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      let imageUrl = null;

      // Upload image if provided
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('waste-images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('waste-images')
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      // Insert report
      const { error } = await supabase.from("waste_reports").insert({
        user_id: user.id,
        ...formData,
        image_url: imageUrl,
      });

      if (error) throw error;

      // Award points
      const { data: points } = await supabase
        .from("eco_points")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (points) {
        await supabase
          .from("eco_points")
          .update({
            points: points.points + 10,
            total_reports: points.total_reports + 1,
          })
          .eq("user_id", user.id);
      } else {
        await supabase.from("eco_points").insert({
          user_id: user.id,
          points: 10,
          total_reports: 1,
        });
      }

      toast.success("Report submitted successfully! You earned 10 EcoPoints.");
      navigate("/");
    } catch (error: any) {
      console.error("Error submitting report:", error);
      toast.error(error.message || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container py-8">
        <Card className="max-w-2xl mx-auto shadow-elevated">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <MapPin className="h-6 w-6 text-primary" />
              Report Waste Issue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Issue Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Overflowing garbage bin"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide details about the waste issue..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location Address *</Label>
                <Input
                  id="location"
                  placeholder="Enter or auto-detected location"
                  value={formData.location_address}
                  onChange={(e) => setFormData({ ...formData, location_address: e.target.value })}
                  required
                />
                {formData.location_lat && formData.location_lon && (
                  <p className="text-sm text-muted-foreground">
                    Coordinates: {formData.location_lat.toFixed(6)}, {formData.location_lon.toFixed(6)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Upload Photo (Optional)</Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="flex-1"
                  />
                  <Camera className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                <Send className="mr-2 h-5 w-5" />
                {loading ? "Submitting..." : "Submit Report"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}