import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Code, Github } from "lucide-react";
import { HeroSection } from "@/components/layout/hero-section";
import { FeatureCarousel } from "@/components/layout/feature-carousel";
import { CTASection } from "@/components/layout/cta-section";
import { Footer } from "@/components/layout/footer";
import ClickSpark from "@/components/ui/click-spark";
import PillNav from "@/components/ui/pill-nav";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Features", href: "#features" },
  { label: "Modules", href: "#modules" }
];

export default function Home() {
  return (
    <ClickSpark sparkColor="#00ffff" sparkCount={12} sparkRadius={20}>
      <div className="min-h-screen bg-[#0A0A0A] text-gray-100">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-cyan-400/20 bg-black/80 backdrop-blur-lg">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <PillNav
              logo="/favicon.ico"
              logoAlt="DevCentral"
              items={navItems}
              baseColor="#00ffff"
              pillColor="#000000"
              hoveredPillTextColor="#00ffff"
              pillTextColor="#ffffff"
              initialLoadAnimation={true}
            />
            <div className="flex items-center gap-4">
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
        <FeatureCarousel />
        <CTASection />
        <Footer />
      </div>
    </ClickSpark>
  );
}

