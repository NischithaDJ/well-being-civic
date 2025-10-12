import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Recycle, MapPin, Award, BarChart3, Bell, Truck, Mail, Phone, Linkedin, Instagram } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: MapPin,
      title: "Smart Waste Reporting",
      description: "Report waste issues in your community with precise location tracking and photo evidence"
    },
    {
      icon: Recycle,
      title: "IoT Bin Monitoring",
      description: "Real-time monitoring of smart bins with fill-level alerts and optimized collection routes"
    },
    {
      icon: Truck,
      title: "Van Tracking",
      description: "Track garbage collection vehicles in real-time and get notifications about pickup schedules"
    },
    {
      icon: Award,
      title: "Eco Rewards",
      description: "Earn points for responsible waste management and climb the community leaderboard"
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      description: "Visualize waste management data with interactive charts and insights"
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Stay updated with real-time alerts about waste collection and community initiatives"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950 dark:via-emerald-950 dark:to-teal-950 py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-6xl mx-auto text-center relative z-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-green-100 dark:bg-green-900 rounded-full animate-scale-in">
            <Recycle className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">Smart Waste Management Platform</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900 dark:text-white animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Building Cleaner,
            <span className="text-green-600 dark:text-green-400"> Greener Cities</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Join our community-driven initiative to revolutionize urban waste management through smart technology, 
            real-time tracking, and citizen engagement.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Button 
              size="lg" 
              className="text-lg px-8 hover-scale"
              onClick={() => navigate("/auth?mode=signup")}
            >
              Get Started Free
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 hover-scale"
              onClick={() => navigate("/auth")}
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-foreground">Powerful Features for Sustainable Cities</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to manage, track, and improve waste management in your community
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="hover-scale transition-all duration-300 hover:shadow-lg animate-fade-in border-green-100 dark:border-green-900"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Problem-Solution Awareness Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-950 dark:to-emerald-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">The Waste Management Challenge</h2>
            <p className="text-lg text-gray-700 dark:text-gray-300 max-w-3xl mx-auto">
              Urban waste management faces critical challenges that affect our environment, health, and quality of life
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <Card className="bg-white/50 dark:bg-gray-900/50 backdrop-blur border-red-200 dark:border-red-900 animate-fade-in">
              <CardHeader>
                <CardTitle className="text-red-600 dark:text-red-400 text-2xl">The Problems</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">Overflowing bins creating health hazards and unpleasant odors</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">Inefficient collection routes wasting fuel and time</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">Lack of citizen engagement in waste management initiatives</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">No visibility into collection schedules and system performance</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/50 dark:bg-gray-900/50 backdrop-blur border-green-200 dark:border-green-900 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <CardHeader>
                <CardTitle className="text-green-600 dark:text-green-400 text-2xl">Our Solutions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">Real-time IoT sensors detect fill levels and trigger timely collection</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">AI-optimized routes reduce fuel consumption by up to 40%</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">Gamified rewards system motivates community participation</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700 dark:text-gray-300">Transparent analytics and real-time tracking for all stakeholders</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-700 dark:to-emerald-700 text-white border-0 animate-scale-in">
            <CardContent className="p-8 text-center">
              <h3 className="text-3xl font-bold mb-4">Together, We Can Make a Difference</h3>
              <p className="text-lg mb-6 text-green-50">
                Join thousands of citizens, municipal workers, and administrators already using our platform 
                to create cleaner, healthier communities.
              </p>
              <Button 
                size="lg" 
                variant="secondary"
                className="hover-scale"
                onClick={() => navigate("/auth?mode=signup")}
              >
                Start Your Journey Today
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Get In Touch</h2>
            <p className="text-lg text-gray-300">
              Have questions? We're here to help you make your city cleaner and greener
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <a 
              href="mailto:contact@wellbeing.com" 
              className="flex flex-col items-center gap-3 p-6 rounded-lg bg-white/10 hover:bg-white/20 transition-all hover-scale group"
            >
              <div className="w-16 h-16 rounded-full bg-green-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Mail className="w-8 h-8" />
              </div>
              <span className="font-medium">Email Us</span>
              <span className="text-sm text-gray-300">contact@wellbeing.com</span>
            </a>

            <a 
              href="tel:+1234567890" 
              className="flex flex-col items-center gap-3 p-6 rounded-lg bg-white/10 hover:bg-white/20 transition-all hover-scale group"
            >
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Phone className="w-8 h-8" />
              </div>
              <span className="font-medium">Call Us</span>
              <span className="text-sm text-gray-300">+1 (234) 567-890</span>
            </a>

            <a 
              href="https://linkedin.com/company/wellbeing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-3 p-6 rounded-lg bg-white/10 hover:bg-white/20 transition-all hover-scale group"
            >
              <div className="w-16 h-16 rounded-full bg-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Linkedin className="w-8 h-8" />
              </div>
              <span className="font-medium">LinkedIn</span>
              <span className="text-sm text-gray-300">@wellbeing</span>
            </a>

            <a 
              href="https://instagram.com/wellbeing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-3 p-6 rounded-lg bg-white/10 hover:bg-white/20 transition-all hover-scale group"
            >
              <div className="w-16 h-16 rounded-full bg-pink-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Instagram className="w-8 h-8" />
              </div>
              <span className="font-medium">Instagram</span>
              <span className="text-sm text-gray-300">@wellbeing</span>
            </a>
          </div>

          <div className="text-center text-gray-400 text-sm">
            <p>&copy; 2025 Well-Being Platform. All rights reserved.</p>
            <p className="mt-2">Making cities cleaner, one smart bin at a time. 🌱</p>
          </div>
        </div>
      </section>
    </div>
  );
}