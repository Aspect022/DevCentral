"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Github } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();

  const handleGitHubSignIn = async () => {
    try {
      // In production, this would call your backend API to get the GitHub OAuth URL
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/api/auth/github`);
      const data = await response.json();
      
      // Redirect to GitHub OAuth
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Error initiating GitHub OAuth:", error);
      // For demo purposes, show a message
      alert("GitHub OAuth is not configured yet. Please set up GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in the backend .env file.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-secondary p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Welcome to DevCentral</CardTitle>
          <CardDescription>
            Sign in with your GitHub account to get started
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleGitHubSignIn}
            className="w-full" 
            size="lg"
          >
            <Github className="mr-2 h-5 w-5" />
            Sign in with GitHub
          </Button>
          
          <div className="text-center text-sm text-muted-foreground">
            <p>By signing in, you agree to our Terms of Service and Privacy Policy</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
