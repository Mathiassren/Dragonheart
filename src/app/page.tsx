"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Heart, Zap, Shield } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0B] text-[#ECEAF6]">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10 w-64 h-64 rounded-full bg-[#FF3FA4]/10 blur-3xl"
          animate={{
            x: [0, 30, 0],
            opacity: [0.4, 0.6, 0.4],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-[#0FF0FC]/10 blur-3xl"
          animate={{
            x: [0, -20, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/3 w-96 h-96 rounded-full bg-[#7A5CFF]/10 blur-3xl"
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 w-full py-6 px-4 md:px-8 flex justify-between items-center">
        <Link href="/" className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF3FA4] to-[#7A5CFF] flex items-center justify-center">
            <span className="text-xl font-bold">D</span>
          </div>
          <h2 className="ml-2 text-xl font-bold">DungeonDate</h2>
        </Link>
        <nav className="flex items-center gap-4">
          <Button
            variant="ghost"
            className="text-[#ECEAF6] hover:text-[#0FF0FC]"
          >
            About
          </Button>
          <Button
            variant="ghost"
            className="text-[#ECEAF6] hover:text-[#0FF0FC]"
          >
            How It Works
          </Button>
          {user ? (
            <Link href="/dungeons">
              <Button className="bg-gradient-to-r from-[#FF3FA4] to-[#7A5CFF] hover:from-[#FF3FA4]/90 hover:to-[#7A5CFF]/90">
                Enter Dungeons
              </Button>
            </Link>
          ) : (
            <Link href="/auth">
              <Button
                variant="outline"
                className="border-[#FF3FA4] text-[#FF3FA4] hover:bg-[#FF3FA4]/10"
              >
                Sign In
              </Button>
            </Link>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="text-[#FF3FA4]">Dungeon Runs</span>, Not Swipes
          </h1>

          <p className="text-xl md:text-2xl mb-8 text-[#ECEAF6]/80">
            Find your perfect match through interactive adventures that reveal
            true compatibility. No swiping, no superficial judgments—just
            authentic connections through shared experiences.
          </p>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
            {user ? (
              <Link href="/dungeons">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-[#FF3FA4] to-[#7A5CFF] hover:from-[#FF3FA4]/90 hover:to-[#7A5CFF]/90 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-[#FF3FA4]/20"
                >
                  Continue Your Adventure <ArrowRight className="ml-2" />
                </Button>
              </Link>
            ) : (
              <Link href="/auth">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-[#FF3FA4] to-[#7A5CFF] hover:from-[#FF3FA4]/90 hover:to-[#7A5CFF]/90 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-[#FF3FA4]/20"
                >
                  Enter the Dungeon <ArrowRight className="ml-2" />
                </Button>
              </Link>
            )}
          </motion.div>

          <p className="mt-6 text-sm text-[#ECEAF6]/60">
            No swiping. No endless messaging. Just adventure and authentic
            connections.
          </p>
        </motion.div>
      </main>

      {/* Feature Highlights */}
      <section className="relative z-10 py-16 px-4 md:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            How <span className="text-[#0FF0FC]">DungeonDate</span> Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              className="bg-[#111118] p-6 rounded-xl border border-[#FF3FA4]/20 hover:border-[#FF3FA4]/40 transition-colors"
              whileHover={{ y: -5 }}
            >
              <div className="w-12 h-12 rounded-full bg-[#FF3FA4]/20 flex items-center justify-center mb-4">
                <Heart className="text-[#FF3FA4] w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Solo Dungeon Runs</h3>
              <p className="text-[#ECEAF6]/70">
                Complete themed adventures to build your compatibility profile.
                Each choice reveals your personality and values.
              </p>
            </motion.div>

            <motion.div
              className="bg-[#111118] p-6 rounded-xl border border-[#0FF0FC]/20 hover:border-[#0FF0FC]/40 transition-colors"
              whileHover={{ y: -5 }}
            >
              <div className="w-12 h-12 rounded-full bg-[#0FF0FC]/20 flex items-center justify-center mb-4">
                <Zap className="text-[#0FF0FC] w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Smart Matching</h3>
              <p className="text-[#ECEAF6]/70">
                Our algorithm analyzes your dungeon choices to find users with
                complementary personalities and shared values.
              </p>
            </motion.div>

            <motion.div
              className="bg-[#111118] p-6 rounded-xl border border-[#7A5CFF]/20 hover:border-[#7A5CFF]/40 transition-colors"
              whileHover={{ y: -5 }}
            >
              <div className="w-12 h-12 rounded-full bg-[#7A5CFF]/20 flex items-center justify-center mb-4">
                <Shield className="text-[#7A5CFF] w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Auto-Unlock Chat</h3>
              <p className="text-[#ECEAF6]/70">
                When compatibility reaches 65%+, chat unlocks automatically. No
                awkward first messages or rejection anxiety.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-16 px-4 md:px-8 bg-[#111118]/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8">
            Join Thousands of{" "}
            <span className="text-[#FF3FA4]">Adventurers</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold text-[#0FF0FC] mb-2">
                10,000+
              </div>
              <div className="text-[#ECEAF6]/70">Active Adventurers</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#FF3FA4] mb-2">
                2,500+
              </div>
              <div className="text-[#ECEAF6]/70">Successful Matches</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#7A5CFF] mb-2">50+</div>
              <div className="text-[#ECEAF6]/70">Unique Dungeons</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 w-full py-8 px-4 md:px-8 border-t border-[#ECEAF6]/10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-4 md:mb-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF3FA4] to-[#7A5CFF] flex items-center justify-center mr-2">
              <span className="text-sm font-bold">D</span>
            </div>
            <span className="font-bold">DungeonDate</span>
          </div>
          <div className="text-center text-[#ECEAF6]/60 text-sm">
            <p>
              © 2024 DungeonDate. All rights reserved. Find love through
              adventure.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
