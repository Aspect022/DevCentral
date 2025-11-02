"use client";

import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Code, Sparkles, GitPullRequest, FolderKanban, Lightbulb, Github } from "lucide-react";

const features = [
  {
    icon: Code,
    title: "Code Module",
    description: "Advanced code editor with syntax highlighting and snippet management",
    color: "cyan",
  },
  {
    icon: Sparkles,
    title: "AI Assistant",
    description: "Intelligent code suggestions and automated problem-solving",
    color: "purple",
  },
  {
    icon: GitPullRequest,
    title: "Code Review",
    description: "Collaborative code review tools with GitHub integration",
    color: "green",
  },
  {
    icon: FolderKanban,
    title: "Project Management",
    description: "Kanban boards and task tracking for your development projects",
    color: "orange",
  },
  {
    icon: Lightbulb,
    title: "Idea Tracking",
    description: "Capture, organize, and collaborate on development ideas",
    color: "yellow",
  },
  {
    icon: Github,
    title: "GitHub Integration",
    description: "Seamless integration with your GitHub repositories and workflow",
    color: "pink",
  },
];

const colorClasses = {
  cyan: "text-cyan-400 group-hover:text-cyan-300",
  purple: "text-purple-400 group-hover:text-purple-300",
  green: "text-green-400 group-hover:text-green-300",
  orange: "text-orange-400 group-hover:text-orange-300",
  yellow: "text-yellow-400 group-hover:text-yellow-300",
  pink: "text-pink-400 group-hover:text-pink-300",
};

const glowClasses = {
  cyan: "group-hover:shadow-cyan-400/30",
  purple: "group-hover:shadow-purple-400/30",
  green: "group-hover:shadow-green-400/30",
  orange: "group-hover:shadow-orange-400/30",
  yellow: "group-hover:shadow-yellow-400/30",
  pink: "group-hover:shadow-pink-400/30",
};

const borderClasses = {
  cyan: "hover:border-cyan-400/50",
  purple: "hover:border-purple-400/50",
  green: "hover:border-green-400/50",
  orange: "hover:border-orange-400/50",
  yellow: "hover:border-yellow-400/50",
  pink: "hover:border-pink-400/50",
};

const bgClasses = {
  cyan: "bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 border-cyan-400/30",
  purple: "bg-gradient-to-br from-purple-500/20 to-purple-500/5 border-purple-400/30",
  green: "bg-gradient-to-br from-green-500/20 to-green-500/5 border-green-400/30",
  orange: "bg-gradient-to-br from-orange-500/20 to-orange-500/5 border-orange-400/30",
  yellow: "bg-gradient-to-br from-yellow-500/20 to-yellow-500/5 border-yellow-400/30",
  pink: "bg-gradient-to-br from-pink-500/20 to-pink-500/5 border-pink-400/30",
};

export function FeatureCards() {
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.05, y: -5 }}
            className="group"
          >
            <Card className={`bg-black/40 backdrop-blur-sm border-gray-800 ${borderClasses[feature.color as keyof typeof borderClasses]} transition-all duration-300 hover:shadow-lg ${glowClasses[feature.color as keyof typeof glowClasses]} h-full`}>
              <CardHeader>
                <div className={`h-12 w-12 rounded-lg border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${bgClasses[feature.color as keyof typeof bgClasses]}`}>
                  <feature.icon className={`h-6 w-6 ${colorClasses[feature.color as keyof typeof colorClasses]}`} />
                </div>
                <CardTitle className="text-gray-100 group-hover:text-white transition-colors">
                  {feature.title}
                </CardTitle>
                <CardDescription className="text-gray-400 group-hover:text-gray-300 transition-colors">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
