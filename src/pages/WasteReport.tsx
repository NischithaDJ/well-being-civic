import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { MapPin, Camera, Send, Navigation, Search } from "lucide-react";

declare global {
  interface Window {
    L: any;
  }
}

const loadLeaflet = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve();

    if (!document.querySelector("#leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existing = document.querySelector("#leaflet-script") as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Map loading failed")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-script";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Map loading failed"));
    document.body.appendChild(script);
  });
};

export default function WasteReport() {
  const navigate = useNavigate();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [mapSearch, setMapSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const [detecting, setDetecting] = useState(false);

  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerInstance = useRef<any>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location_address: "",
    location_lat: null as number | null,
    location_lon: null as number | null,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      navigate("/auth");
      return;
    }

    setUser(user);
  };

  // Convert GPS coordinates into a complete readable address
  const updateSelectedLocation = async (lat: number, lon: number) => {
    setFormData(prev => ({
      ...prev,
      location_lat: lat,
      location_lon: lon,
      location_address: "Detecting full address...",
    }));

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&addressdetails=1&zoom=18`
      );

      if (!response.ok) throw new Error("Address lookup failed");

      const result = await response.json();
      const a = result.address || {};

      const fullAddress = result.display_name || [
        a.house_number,
        a.road,
        a.suburb,
        a.neighbourhood,
        a.city || a.town || a.village,
        a.county,
        a.state,
        a.postcode,
        a.country,
      ].filter(Boolean).join(", ");

      setFormData(prev => ({
        ...prev,
        location_lat: lat,
        location_lon: lon,
        location_address: fullAddress || `${lat}, ${lon}`,
      }));
    } catch (error) {
      console.error(error);

      setFormData(prev => ({
        ...prev,
        location_lat: lat,
        location_lon: lon,
        location_address: `${lat.toFixed(6)}, ${lon.toFixed(6)}`,
      }));

      toast.error("Full address unavailable. Please enter it manually.");
    }
  };

  // Detect current location
  const getLocation = () => {
    if (!navigator.geolocation) {
      toast.error("GPS is not supported by your browser.");
      return;
    }

    setDetecting(true);

    navigator.geolocation.getCurrentPosition(
      async position => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        await updateSelectedLocation(lat, lon);

        if (mapInstance.current) {
          mapInstance.current.setView([lat, lon], 17);

          if (markerInstance.current) {
            markerInstance.current.setLatLng([lat, lon]);
          } else {
            markerInstance.current = window.L.marker([lat, lon])
              .addTo(mapInstance.current);
          }
        }

        setDetecting(false);
        toast.success("Location detected successfully!");
      },
      error => {
        console.error(error);
        setDetecting(false);
        toast.error("Allow location permission or select a location on the map.");
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    checkUser();
    getLocation();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!showMap || !mapContainer.current) return;

    let cancelled = false;

    const initializeMap = async () => {
      try {
        await loadLeaflet();

        if (cancelled || !mapContainer.current) return;

        if (mapInstance.current) {
          mapInstance.current.remove();
          mapInstance.current = null;
          markerInstance.current = null;
        }

        const L = window.L;
        const lat = formData.location_lat ?? 12.9716;
        const lon = formData.location_lon ?? 77.5946;

        const map = L.map(mapContainer.current).setView(
          [lat, lon],
          formData.location_lat !== null ? 16 : 12
        );

        mapInstance.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        if (formData.location_lat !== null && formData.location_lon !== null) {
          markerInstance.current = L.marker([lat, lon]).addTo(map);
        }

        map.on("click", (event: any) => {
          const selectedLat = event.latlng.lat;
          const selectedLon = event.latlng.lng;

          if (markerInstance.current) {
            markerInstance.current.setLatLng([selectedLat, selectedLon]);
          } else {
            markerInstance.current = L.marker([selectedLat, selectedLon]).addTo(map);
          }

          updateSelectedLocation(selectedLat, selectedLon);
        });

        setTimeout(() => {
          if (!cancelled) map.invalidateSize();
        }, 250);
      } catch (error) {
        console.error(error);
        toast.error("Unable to load map.");
      }
    };

    initializeMap();

    return () => {
      cancelled = true;

      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markerInstance.current = null;
      }
    };
  }, [showMap]);

  // Search location
  const searchLocation = async () => {
    if (!mapSearch.trim()) {
      toast.error("Enter a location to search.");
      return;
    }

    setSearching(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(mapSearch)}`
      );

      if (!response.ok) throw new Error("Search failed");

      const results = await response.json();

      if (!results.length) {
        toast.error("Location not found.");
        return;
      }

      const result = results[0];
      const lat = Number(result.lat);
      const lon = Number(result.lon);

      if (mapInstance.current) {
        mapInstance.current.setView([lat, lon], 16);

        if (markerInstance.current) {
          markerInstance.current.setLatLng([lat, lon]);
        } else {
          markerInstance.current = window.L.marker([lat, lon])
            .addTo(mapInstance.current);
        }
      }

      await updateSelectedLocation(lat, lon);
      toast.success("Location selected!");
    } catch (error) {
      console.error(error);
      toast.error("Unable to search this location.");
    } finally {
      setSearching(false);
    }
  };

  // Submit report
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    if (
      formData.location_lat === null ||
      formData.location_lon === null ||
      !formData.location_address.trim() ||
      formData.location_address === "Detecting full address..."
    ) {
      toast.error("Please select and confirm your location.");
      return;
    }

    setLoading(true);

    try {
      let imageUrl = null;

      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("waste-images")
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("waste-images")
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      const { error } = await supabase.from("waste_reports").insert({
        user_id: user.id,
        ...formData,
        image_url: imageUrl,
      });

      if (error) throw error;

      const { data: points } = await supabase
        .from("eco_points")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (points) {
        await supabase.from("eco_points").update({
          points: points.points + 10,
          total_reports: points.total_reports + 1,
        }).eq("user_id", user.id);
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
      console.error(error);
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
                  onChange={e => setFormData(prev => ({
                    ...prev, title: e.target.value
                  }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide details about the waste issue..."
                  value={formData.description}
                  onChange={e => setFormData(prev => ({
                    ...prev, description: e.target.value
                  }))}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Full Location Address *</Label>
                <Input
                  id="location"
                  placeholder="Your detected full address will appear here"
                  value={formData.location_address}
                  onChange={e => setFormData(prev => ({
                    ...prev, location_address: e.target.value
                  }))}
                  required
                />

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={getLocation}
                  disabled={detecting}
                >
                  <Navigation className="mr-2 h-4 w-4" />
                  {detecting ? "Detecting Location..." : "Detect My Current Location"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowMap(!showMap)}
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  {showMap ? "Close Map" : "Select Location on Map"}
                </Button>

                {showMap && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Search area, street or place..."
                        value={mapSearch}
                        onChange={e => setMapSearch(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            searchLocation();
                          }
                        }}
                      />

                      <Button
                        type="button"
                        onClick={searchLocation}
                        disabled={searching}
                      >
                        <Search className="h-4 w-4" />
                      </Button>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={getLocation}
                      disabled={detecting}
                    >
                      <Navigation className="mr-2 h-4 w-4" />
                      Use My Current Location
                    </Button>

                    <div
                      ref={mapContainer}
                      className="w-full h-80 rounded-lg border z-0"
                    />

                    <p className="text-sm text-muted-foreground">
                      Tap anywhere on the map to select the exact location.
                    </p>

                    <Button
                      type="button"
                      className="w-full"
                      onClick={() => setShowMap(false)}
                      disabled={formData.location_lat === null}
                    >
                      Confirm Location
                    </Button>
                  </div>
                )}

                {formData.location_lat !== null && formData.location_lon !== null && (
                  <p className="text-sm text-muted-foreground">
                    Latitude: {formData.location_lat.toFixed(6)}
                    {" | "}
                    Longitude: {formData.location_lon.toFixed(6)}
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
                    onChange={e => setImageFile(e.target.files?.[0] || null)}
                    className="flex-1"
                  />
                  <Camera className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={loading}
              >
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
