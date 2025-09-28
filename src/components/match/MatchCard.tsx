"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "../ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { MessageSquare, Users, Eye } from "lucide-react";

interface MatchCardProps {
  user?: {
    id: string;
    username: string;
    displayName?: string;
    photoUrl?: string;
    city?: string;
  };
  compatibilityScore?: number;
  alignedTraits?: Array<{ trait: string; score: number }>;
  isChatUnlocked?: boolean;
  onViewProfile?: (userId: string) => void;
  onInviteToDuo?: (userId: string) => void;
  onOpenChat?: (userId: string) => void;
}

const MatchCard = ({
  user = {
    id: "user-123",
    username: "MysticRogue",
    displayName: "Alex",
    photoUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    city: "Shadowvale",
  },
  compatibilityScore = 78,
  alignedTraits = [
    { trait: "Adventure", score: 92 },
    { trait: "Curiosity", score: 85 },
    { trait: "Humor", score: 76 },
  ],
  isChatUnlocked = compatibilityScore >= 65,
  onViewProfile = () => {},
  onInviteToDuo = () => {},
  onOpenChat = () => {},
}: MatchCardProps) => {
  // Function to determine badge color based on compatibility score
  const getBadgeVariant = () => {
    if (compatibilityScore >= 80) return "default";
    if (compatibilityScore >= 65) return "secondary";
    return "outline";
  };

  // Function to get the badge background color style
  const getBadgeStyle = () => {
    if (compatibilityScore >= 80) return "bg-[#FF3FA4]";
    if (compatibilityScore >= 65) return "bg-[#7A5CFF]";
    return "bg-[#111118] border-[#0FF0FC] text-[#0FF0FC]";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-[350px]"
    >
      <Card className="h-[450px] overflow-hidden border border-[#222230] bg-[#111118] text-[#ECEAF6] shadow-lg hover:shadow-[0_0_15px_rgba(122,92,255,0.3)] transition-shadow duration-300">
        <div className="relative h-[250px] overflow-hidden">
          {/* Profile Image */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0A0A0B]/80">
            <img
              src={
                user.photoUrl ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
              }
              alt={user.username}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Compatibility Badge */}
          <div className="absolute right-3 top-3">
            <Badge
              variant={getBadgeVariant()}
              className={`text-md font-bold px-3 py-1 ${getBadgeStyle()}`}
            >
              {compatibilityScore}% Match
            </Badge>
          </div>

          {/* User Info */}
          <div className="absolute bottom-3 left-3 flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-[#FF3FA4]">
              <AvatarImage
                src={
                  user.photoUrl ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
                }
              />
              <AvatarFallback className="bg-[#222230] text-[#FF3FA4]">
                {user.displayName?.charAt(0) || user.username.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-xl font-bold">
                {user.displayName || user.username}
              </h3>
              {user.city && (
                <p className="text-sm text-[#ECEAF6]/70">{user.city}</p>
              )}
            </div>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Aligned Traits */}
          <div className="mb-4">
            <h4 className="mb-2 text-sm font-medium text-[#0FF0FC]">
              Top Aligned Traits
            </h4>
            <div className="flex flex-wrap gap-2">
              {alignedTraits.map((trait, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1 rounded-full bg-[#222230] px-3 py-1 text-xs"
                >
                  <span>{trait.trait}</span>
                  <span className="font-bold text-[#FF3FA4]">
                    {trait.score}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-auto flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-[#222230] bg-[#0A0A0B] hover:bg-[#222230] hover:text-[#0FF0FC]"
                    onClick={() => onViewProfile(user.id)}
                  >
                    <Eye className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Profile</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-[#222230] bg-[#0A0A0B] hover:bg-[#222230] hover:text-[#7A5CFF]"
                    onClick={() => onInviteToDuo(user.id)}
                  >
                    <Users className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Invite to Duo Run</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button
              className={`flex-1 ${isChatUnlocked ? "bg-[#FF3FA4] hover:bg-[#FF3FA4]/80" : "bg-[#222230] text-[#ECEAF6]/50 cursor-not-allowed"}`}
              disabled={!isChatUnlocked}
              onClick={() => isChatUnlocked && onOpenChat(user.id)}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              {isChatUnlocked ? "Open Chat" : "Chat Locked"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default MatchCard;
