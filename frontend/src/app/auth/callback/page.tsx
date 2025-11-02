"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    
    const handleCallback = async (authCode: string) => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${apiUrl}/api/auth/github/callback?code=${authCode}`, {
          method: "POST",
        });
        
        if (!response.ok) {
          throw new Error("Failed to authenticate");
        }
        
        const data = await response.json();
        
        // Store the token (in production, use secure storage)
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("user", JSON.stringify(data.user));
        
        // Redirect to dashboard
        router.push("/code");
      } catch (error) {
        console.error("Authentication error:", error);
        setError("Failed to authenticate with GitHub");
      }
    };
    
    if (code) {
      handleCallback(code);
    } else {
      setError("No authorization code received");
    }
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-secondary p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Authenticating...</CardTitle>
          <CardDescription>
            {error ? error : "Please wait while we sign you in"}
          </CardDescription>
        </CardHeader>
        {error && (
          <CardContent>
            <button 
              onClick={() => router.push("/auth/signin")}
              className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md"
            >
              Try Again
            </button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-secondary p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
        </Card>
      </div>
    }>
      <CallbackContent />
    </Suspense>
  );
}
