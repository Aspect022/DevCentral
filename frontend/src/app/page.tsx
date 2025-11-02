import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Code, Github } from "lucide-react";
import { HeroSection } from "@/components/layout/hero-section";
import { FeatureCards } from "@/components/layout/feature-cards";
import { CTASection } from "@/components/layout/cta-section";
import { Footer } from "@/components/layout/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-100">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-cyan-400/20 bg-black/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="h-6 w-6 text-cyan-400" />
            <span className="font-bold text-xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
              DevCentral
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="text-gray-300 hover:text-cyan-400">
              <Link href="#features">Features</Link>
            </Button>
            <Button variant="ghost" asChild className="text-gray-300 hover:text-cyan-400">
              <Link href="#modules">Modules</Link>
            </Button>
            <ModeToggle />
            <Button 
              asChild 
              className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
            >
              <Link href="/auth/signin">
                <Github className="h-4 w-4 mr-2" />
                Sign In
              </Link>
            </Button>
          </div>
        </div>
      </nav>

      <HeroSection />
      <FeatureCards />
      <CTASection />
      <Footer />
    </div>
  );
}

