import { Mail, Phone, Twitter, Instagram, MapPin, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";

const Contact = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-foreground">About Well-being</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A Smart Waste Management & Civic Well-being Platform developed for the IBM Z Datathon.
              Combining IoT data, citizen participation, and data analytics to promote city cleanliness
              and environmental sustainability.
            </p>
          </div>

          {/* Mission Card */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl">Our Mission</CardTitle>
              <CardDescription>
                Empowering communities through technology
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Well-being integrates IoT sensors, real-time monitoring, and citizen engagement to create
                cleaner, more sustainable cities. Our platform enables citizens to actively participate in
                waste management while rewarding eco-friendly behaviors through our EcoPoints system.
              </p>
              <div className="grid md:grid-cols-3 gap-4 pt-4">
                <div className="text-center p-4 bg-primary/5 rounded-lg">
                  <div className="text-3xl font-bold text-primary">500+</div>
                  <div className="text-sm text-muted-foreground">IoT Bins Monitored</div>
                </div>
                <div className="text-center p-4 bg-secondary/10 rounded-lg">
                  <div className="text-3xl font-bold text-secondary">1000+</div>
                  <div className="text-sm text-muted-foreground">Active Citizens</div>
                </div>
                <div className="text-center p-4 bg-accent/10 rounded-lg">
                  <div className="text-3xl font-bold text-accent-foreground">95%</div>
                  <div className="text-sm text-muted-foreground">Response Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary" />
                  Get in Touch
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <a 
                    href="mailto:contact@wellbeing.com"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
                  >
                    <Mail className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-sm font-medium">Email</div>
                      <div className="text-sm text-muted-foreground">contact@wellbeing.com</div>
                    </div>
                  </a>
                  
                  <a 
                    href="tel:+911234567890"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
                  >
                    <Phone className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-sm font-medium">Phone</div>
                      <div className="text-sm text-muted-foreground">+91 123 456 7890</div>
                    </div>
                  </a>

                  <div className="flex items-center gap-3 p-3 rounded-lg">
                    <Clock className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-sm font-medium">Support Hours</div>
                      <div className="text-sm text-muted-foreground">Mon-Fri, 9:00 AM - 6:00 PM IST</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-lg">
                    <MapPin className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-sm font-medium">Address</div>
                      <div className="text-sm text-muted-foreground">Mumbai, Maharashtra, India</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Connect With Us</CardTitle>
                <CardDescription>Follow us on social media for updates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <a
                  href="https://twitter.com/wellbeing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Twitter className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">Twitter</div>
                    <div className="text-sm text-muted-foreground">@wellbeing</div>
                  </div>
                </a>

                <a
                  href="https://instagram.com/wellbeing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-secondary hover:bg-secondary/5 transition-all group"
                >
                  <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                    <Instagram className="w-6 h-6 text-secondary" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">Instagram</div>
                    <div className="text-sm text-muted-foreground">@wellbeing</div>
                  </div>
                </a>

                <div className="pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-3">
                    Have questions or feedback? We'd love to hear from you!
                  </p>
                  <Button className="w-full" asChild>
                    <a href="mailto:contact@wellbeing.com">
                      <Mail className="w-4 h-4 mr-2" />
                      Send us an Email
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Team Section */}
          <Card>
            <CardHeader>
              <CardTitle>Our Team</CardTitle>
              <CardDescription>
                Passionate individuals working towards a cleaner tomorrow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Well-being is developed by a dedicated team of developers, environmental scientists,
                and civic engagement specialists. Together, we're building technology that makes a
                real difference in our communities.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Contact;
