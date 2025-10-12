import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Mail, Phone, Twitter, Instagram } from "lucide-react";
import logo from "@/assets/wellbeing_logo.jpg";

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) navigate("/");
    });
  }, [navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: {
              full_name: fullName,
            },
          },
        });
        if (error) throw error;
        toast.success("Account created! Please check your email to verify.");
        navigate("/");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success("Signed in successfully!");
        navigate("/");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-secondary/10 to-accent/10 p-4">
      <div className="w-full max-w-md space-y-6">
        <Card className="shadow-elevated">
          <CardHeader className="space-y-4 text-center">
            <div className="flex justify-center">
              <img src={logo} alt="Well-being Logo" className="h-16 w-16 rounded-lg" />
            </div>
            <div>
              <CardTitle className="text-2xl">Welcome to Well-being</CardTitle>
              <CardDescription>
                {isSignUp ? "Create an account to get started" : "Sign in to your account"}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() => setIsSignUp(!isSignUp)}
              >
                {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Contact Section */}
        <Card className="shadow-elevated">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Get in Touch</CardTitle>
            <CardDescription>Connect with us on social media or reach out directly</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Social Media Links */}
            <div className="flex gap-2">
              <a
                href="https://twitter.com/wellbeing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <Twitter className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">Twitter</span>
              </a>
              <a
                href="https://instagram.com/wellbeing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border border-border hover:border-secondary hover:bg-secondary/5 transition-all group"
              >
                <Instagram className="w-5 h-5 text-secondary" />
                <span className="text-sm font-medium">Instagram</span>
              </a>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-2 gap-2">
              <a 
                href="mailto:contact@wellbeing.com"
                className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
              >
                <Mail className="w-4 h-4 text-primary" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium">Email</div>
                  <div className="text-xs text-muted-foreground truncate">contact@wellbeing.com</div>
                </div>
              </a>
              
              <a 
                href="tel:+911234567890"
                className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
              >
                <Phone className="w-4 h-4 text-primary" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium">Phone</div>
                  <div className="text-xs text-muted-foreground">+91 123 456 7890</div>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}