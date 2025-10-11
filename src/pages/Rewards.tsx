import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Award, Trophy, Medal, Star } from "lucide-react";

export default function Rewards() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [userPoints, setUserPoints] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    checkUser();
    fetchRewardsData();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }
    setUser(user);
  };

  const fetchRewardsData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch user's points
      const { data: pointsData } = await supabase
        .from("eco_points")
        .select("*")
        .eq("user_id", user.id)
        .single();

      setUserPoints(pointsData);

      // Fetch leaderboard
      const { data: leaderboardData } = await supabase
        .from("eco_points")
        .select(`
          *,
          profiles(full_name)
        `)
        .order("points", { ascending: false })
        .limit(10);

      setLeaderboard(leaderboardData || []);
    } catch (error) {
      console.error("Error fetching rewards data:", error);
    }
  };

  const getBadgeIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <Star className="h-5 w-5 text-muted-foreground" />;
  };

  const getNextBadge = (points: number) => {
    if (points < 50) return { name: "Eco Beginner", pointsNeeded: 50 - points, progress: (points / 50) * 100 };
    if (points < 100) return { name: "Eco Warrior", pointsNeeded: 100 - points, progress: (points / 100) * 100 };
    if (points < 250) return { name: "Eco Champion", pointsNeeded: 250 - points, progress: (points / 250) * 100 };
    return { name: "Eco Legend", pointsNeeded: 0, progress: 100 };
  };

  const nextBadge = userPoints ? getNextBadge(userPoints.points) : null;

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">EcoPoints & Rewards</h1>
          <p className="text-lg text-muted-foreground">
            Earn points for eco-friendly actions and climb the leaderboard
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          {/* User Stats Card */}
          <Card className="md:col-span-2 shadow-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-6 w-6 text-primary" />
                My EcoPoints
              </CardTitle>
            </CardHeader>
            <CardContent>
              {userPoints ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-4xl font-bold text-primary">{userPoints.points}</p>
                      <p className="text-sm text-muted-foreground mt-1">Total Points</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-foreground">{userPoints.total_reports}</p>
                      <p className="text-sm text-muted-foreground mt-1">Reports Submitted</p>
                    </div>
                  </div>

                  {nextBadge && nextBadge.pointsNeeded > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">Next Badge: {nextBadge.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {nextBadge.pointsNeeded} points to go
                        </p>
                      </div>
                      <Progress value={nextBadge.progress} />
                    </div>
                  )}

                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-3">Earned Badges</p>
                    <div className="flex flex-wrap gap-2">
                      {userPoints.badges && userPoints.badges.length > 0 ? (
                        userPoints.badges.map((badge: string, index: number) => (
                          <Badge key={index} variant="secondary" className="px-3 py-1">
                            {badge}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          No badges yet. Keep contributing!
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Start earning points by reporting waste!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Points Guide */}
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-lg">How to Earn Points</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Report Waste</span>
                <Badge variant="secondary">+10 pts</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Verified Report</span>
                <Badge variant="secondary">+20 pts</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Daily Tip Read</span>
                <Badge variant="secondary">+5 pts</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Quiz Complete</span>
                <Badge variant="secondary">+15 pts</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Leaderboard */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-6 w-6 text-primary" />
              Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leaderboard.length > 0 ? (
              <div className="space-y-3">
                {leaderboard.map((entry, index) => {
                  const isCurrentUser = entry.user_id === user?.id;
                  return (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                        isCurrentUser ? "bg-primary/10 border-2 border-primary" : "bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 flex justify-center">
                          {getBadgeIcon(index + 1)}
                        </div>
                        <div>
                          <p className="font-semibold">
                            {entry.profiles?.full_name || "Anonymous"}
                            {isCurrentUser && (
                              <Badge variant="default" className="ml-2">
                                You
                              </Badge>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {entry.total_reports} reports
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">{entry.points}</p>
                        <p className="text-xs text-muted-foreground">points</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No leaderboard data yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}