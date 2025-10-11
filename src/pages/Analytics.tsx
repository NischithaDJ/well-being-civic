import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import Papa from "papaparse";
import { Upload, Download, TrendingUp, Trash2, MapPin, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Analytics() {
  const navigate = useNavigate();
  const [csvData, setCsvData] = useState<any[]>([]);
  const [processedData, setProcessedData] = useState<any>({
    wasteByYear: [],
    wasteByCity: [],
    recyclingRates: [],
    totalWaste: 0,
    avgRecycling: 0,
    totalCities: 0,
  });

  useEffect(() => {
    checkUser();
    loadDefaultData();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) navigate("/auth");
  };

  const loadDefaultData = async () => {
    try {
      const response = await fetch("/data/waste_management.csv");
      const csvText = await response.text();
      
      Papa.parse(csvText, {
        header: true,
        complete: (results) => {
          setCsvData(results.data);
          processCSVData(results.data);
        },
      });
    } catch (error) {
      console.error("Error loading default data:", error);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        setCsvData(results.data);
        processCSVData(results.data);
        toast.success("CSV file uploaded successfully!");
      },
      error: (error) => {
        toast.error("Error parsing CSV: " + error.message);
      },
    });
  };

  const processCSVData = (data: any[]) => {
    // Filter valid data
    const validData = data.filter(row => row["Waste Generated (Tons/Day)"] && row.Year);

    // Waste by year
    const yearMap = new Map();
    validData.forEach(row => {
      const year = row.Year;
      const waste = parseFloat(row["Waste Generated (Tons/Day)"] || 0);
      
      if (yearMap.has(year)) {
        yearMap.set(year, yearMap.get(year) + waste);
      } else {
        yearMap.set(year, waste);
      }
    });

    const wasteByYear = Array.from(yearMap.entries())
      .map(([year, waste]) => ({ year, waste: Math.round(waste) }))
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));

    // Waste by top 10 cities
    const cityMap = new Map();
    validData.forEach(row => {
      const city = row["City/District"];
      const waste = parseFloat(row["Waste Generated (Tons/Day)"] || 0);
      
      if (cityMap.has(city)) {
        cityMap.set(city, cityMap.get(city) + waste);
      } else {
        cityMap.set(city, waste);
      }
    });

    const wasteByCity = Array.from(cityMap.entries())
      .map(([city, waste]) => ({ city, waste: Math.round(waste) }))
      .sort((a, b) => b.waste - a.waste)
      .slice(0, 10);

    // Recycling rates by city
    const recyclingMap = new Map();
    validData.forEach(row => {
      const city = row["City/District"];
      const rate = parseFloat(row["Recycling Rate (%)"] || 0);
      
      if (!recyclingMap.has(city) || recyclingMap.get(city) < rate) {
        recyclingMap.set(city, rate);
      }
    });

    const recyclingRates = Array.from(recyclingMap.entries())
      .map(([city, rate]) => ({ city, rate: Math.round(rate) }))
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 10);

    // Calculate KPIs
    const totalWaste = Math.round(
      validData.reduce((sum, row) => sum + parseFloat(row["Waste Generated (Tons/Day)"] || 0), 0)
    );

    const avgRecycling = Math.round(
      validData.reduce((sum, row) => sum + parseFloat(row["Recycling Rate (%)"] || 0), 0) / validData.length
    );

    const totalCities = new Set(validData.map(row => row["City/District"])).size;

    setProcessedData({
      wasteByYear,
      wasteByCity,
      recyclingRates,
      totalWaste,
      avgRecycling,
      totalCities,
    });
  };

  const downloadProcessedData = () => {
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "processed_waste_data.csv";
    link.click();
    toast.success("Data downloaded successfully!");
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Data Analytics</h1>
          <p className="text-lg text-muted-foreground">
            Upload CSV data and visualize waste management insights
          </p>
        </div>

        {/* Upload Section */}
        <Card className="mb-6 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Upload CSV Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Label htmlFor="csv-upload">Upload your waste management CSV file</Label>
                <Input
                  id="csv-upload"
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="mt-2"
                />
              </div>
              <Button onClick={downloadProcessedData} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* KPI Cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-6">
          <Card className="shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Waste Generated</CardTitle>
              <Trash2 className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {processedData.totalWaste.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Tons/Day (All Data)</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Recycling Rate</CardTitle>
              <TrendingUp className="h-5 w-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{processedData.avgRecycling}%</div>
              <p className="text-xs text-muted-foreground">Across all cities</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Cities</CardTitle>
              <MapPin className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{processedData.totalCities}</div>
              <p className="text-xs text-muted-foreground">In database</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Waste Generation Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={processedData.wasteByYear}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="waste" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Top 10 Cities by Waste</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={processedData.wasteByCity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="city" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="waste" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>Top 10 Cities by Recycling Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={processedData.recyclingRates}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="city" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="rate" fill="#059669" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}