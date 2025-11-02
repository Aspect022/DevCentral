"use client";

import { motion } from "framer-motion";
import Carousel from "@/components/ui/carousel";
import { Code, Sparkles, GitPullRequest, FolderKanban, Lightbulb, Github } from "lucide-react";

const features = [
  {
    title: "Code Module",
    description: "Advanced code editor with syntax highlighting and snippet management",
    id: 1,
    icon: <Code className="h-6 w-6 text-cyan-400" />
  },
  {
    title: "AI Assistant",
    description: "Intelligent code suggestions and automated problem-solving",
    id: 2,
    icon: <Sparkles className="h-6 w-6 text-purple-400" />
  },
  {
    title: "Code Review",
    description: "Collaborative code review tools with GitHub integration",
    id: 3,
    icon: <GitPullRequest className="h-6 w-6 text-green-400" />
  },
  {
    title: "Project Management",
    description: "Kanban boards and task tracking for your development projects",
    id: 4,
    icon: <FolderKanban className="h-6 w-6 text-orange-400" />
  },
  {
    title: "Idea Tracking",
    description: "Capture, organize, and collaborate on development ideas",
    id: 5,
    icon: <Lightbulb className="h-6 w-6 text-yellow-400" />
  },
  {
    title: "GitHub Integration",
    description: "Seamless integration with your GitHub repositories and workflow",
    id: 6,
    icon: <Github className="h-6 w-6 text-pink-400" />
  }
];

export function FeatureCarousel() {
  return (
    <section id="features" className="container mx-auto px-4 py-16 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
          Everything You Need
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          A complete suite of tools designed to streamline your development workflow
        </p>
      </motion.div>

      <div className="flex justify-center items-center">
        <Carousel 
          items={features}
          baseWidth={400}
          autoplay={true}
          autoplayDelay={3000}
          pauseOnHover={true}
          loop={true}
        />
      </div>
    </section>
  );
}
