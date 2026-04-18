// src/app/(admin)/users/[uid]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { FirebaseUser } from "@/lib/types";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function UserDetailPage() {
  const { uid } = useParams();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) return;

    const userRef = doc(db, "Users", uid as string);

    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setUser({
          uid: uid as string,
          ...data,
          createdAt: Number(data.createdAt) || Date.now(),
        } as FirebaseUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [uid]);

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading user...</div>;
  if (!user) return <div className="p-8 text-center text-destructive">User not found</div>;

  return (
    <div className="container max-w-4xl py-8 mx-auto">
      <Card className="border-none shadow-lg">
        <CardHeader className="flex flex-row items-center gap-6 pb-6">
          <Avatar className="h-20 w-20 border-2 border-background">
            <AvatarImage src={(user.profile?.photoURL as string) || undefined} alt={user.name || ""} />
            <AvatarFallback className="text-3xl bg-primary/10 text-primary">
              {(user.name?.[0] || user.email?.[0] || "?").toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div>
            <CardTitle className="text-3xl">{user.name || "Unnamed User"}</CardTitle>
            <p className="text-lg text-muted-foreground">{user.email || "No email"}</p>
          </div>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Account Details */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Account Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">User Type</span>
                  <Badge variant="outline" className="capitalize">
                    {user.userType}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">Status</span>
                  <Badge
                    variant={
                      user.status === "active"
                        ? "default"
                        : user.status === "pending"
                        ? "secondary"
                        : "destructive"
                    }
                    className="capitalize"
                  >
                    {user.status}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">Joined</span>
                  <span>{format(new Date(user.createdAt), "PPP p")}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">UID</span>
                  <span className="font-mono text-xs">{user.uid}</span>
                </div>

                {user.profile?.phone && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground font-medium">Phone</span>
                    <span>{user.profile.phone}</span>
                  </div>
                )}

                {user.profile?.address && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground font-medium">Address</span>
                    <span>{user.profile.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Data */}
          {user.profile && Object.keys(user.profile).length > 0 && (
            <div className="pt-6 border-t">
              <h3 className="text-lg font-semibold mb-4">Additional Profile Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {Object.entries(user.profile).map(([key, value]) => {
                  if (key === "photoURL") return null;
                  return (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-muted-foreground font-medium capitalize">
                        {key.replace(/([A-Z])/g, " $1")}
                      </span>
                      <span>{String(value)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer note */}
          <div className="pt-6 text-xs text-muted-foreground text-center border-t">
            User ID: {user.uid} • Created {format(new Date(user.createdAt), "PPP p")}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}