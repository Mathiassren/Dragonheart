"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Users, ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Participant {
  id: string;
  username: string;
  avatarUrl: string;
  isReady: boolean;
}

interface DuoLobbyProps {
  inviteCode?: string;
  participants?: Participant[];
  compatibilityPercentage?: number;
  onReady?: (userId: string, isReady: boolean) => void;
  onStart?: () => void;
  currentUserId?: string;
}

export default function DuoLobby({
  inviteCode = "DNGN-1234",
  participants = [
    {
      id: "user-1",
      username: "DungeonMaster",
      avatarUrl:
        "https://api.dicebear.com/7.x/avataaars/svg?seed=DungeonMaster",
      isReady: false,
    },
    {
      id: "user-2",
      username: "QuestSeeker",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=QuestSeeker",
      isReady: false,
    },
  ],
  compatibilityPercentage = 0,
  onReady = () => {},
  onStart = () => {},
  currentUserId = "user-1",
}: DuoLobbyProps) {
  const [copied, setCopied] = useState(false);
  const [localParticipants, setLocalParticipants] = useState(participants);

  // Reset copied state after 2 seconds
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const copyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
  };

  const toggleReady = (userId: string) => {
    if (userId !== currentUserId) return;

    const updatedParticipants = localParticipants.map((participant) => {
      if (participant.id === userId) {
        return { ...participant, isReady: !participant.isReady };
      }
      return participant;
    });

    setLocalParticipants(updatedParticipants);
    const participant = updatedParticipants.find((p) => p.id === userId);
    if (participant) {
      onReady(userId, participant.isReady);
    }
  };

  const allReady = localParticipants.every(
    (participant) => participant.isReady,
  );
  const currentUser = localParticipants.find((p) => p.id === currentUserId);
  const otherUser = localParticipants.find((p) => p.id !== currentUserId);

  return (
    <div className="bg-[#0A0A0B] min-h-[500px] w-full max-w-[800px] p-6 rounded-xl">
      <Card className="bg-[#111118] border-none shadow-lg overflow-hidden">
        <CardHeader className="border-b border-[#222230] pb-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-[#ECEAF6] text-2xl font-bold">
              <span className="text-[#FF3FA4]">Duo</span> Dungeon Lobby
            </CardTitle>
            <Badge
              variant="outline"
              className="bg-[#111118] border-[#7A5CFF] text-[#7A5CFF] px-3 py-1 flex items-center gap-1"
            >
              <Users size={14} />
              <span>2 Players</span>
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-6 pb-4">
          {/* Invite Code Section */}
          <div className="mb-8">
            <h3 className="text-[#ECEAF6] text-sm font-medium mb-2">
              Invite Code
            </h3>
            <div className="flex items-center gap-2">
              <div className="bg-[#0A0A0B] text-[#ECEAF6] font-mono text-lg px-4 py-2 rounded-md border border-[#222230] flex-1">
                {inviteCode}
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={copyInviteCode}
                      className="border-[#0FF0FC] text-[#0FF0FC] hover:bg-[#0FF0FC]/10"
                    >
                      {copied ? <Check size={18} /> : <Copy size={18} />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{copied ? "Copied!" : "Copy invite code"}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          {/* Participants Section */}
          <div className="mb-8">
            <h3 className="text-[#ECEAF6] text-sm font-medium mb-4">
              Participants
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {localParticipants.map((participant) => (
                <div
                  key={participant.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${participant.isReady ? "border-[#7A5CFF] bg-[#7A5CFF]/10" : "border-[#222230] bg-[#0A0A0B]"}`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border-2 border-[#222230]">
                      <AvatarImage
                        src={participant.avatarUrl}
                        alt={participant.username}
                      />
                      <AvatarFallback className="bg-[#222230] text-[#ECEAF6]">
                        {participant.username.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-[#ECEAF6] font-medium">
                        {participant.username}
                      </p>
                      <p
                        className={`text-xs ${participant.isReady ? "text-[#7A5CFF]" : "text-[#ECEAF6]/60"}`}
                      >
                        {participant.isReady ? "Ready" : "Not Ready"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#ECEAF6]/60">
                      {participant.isReady ? "Ready" : "Ready?"}
                    </span>
                    <Switch
                      checked={participant.isReady}
                      onCheckedChange={() => toggleReady(participant.id)}
                      disabled={participant.id !== currentUserId}
                      className={
                        participant.id === currentUserId
                          ? "cursor-pointer"
                          : "cursor-not-allowed"
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compatibility Meter */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-[#ECEAF6] text-sm font-medium">
                Compatibility
              </h3>
              <span className="text-[#FF3FA4] font-bold">
                {compatibilityPercentage}%
              </span>
            </div>
            <div className="relative h-4 w-full bg-[#0A0A0B] rounded-full overflow-hidden">
              <motion.div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#FF3FA4] to-[#7A5CFF]"
                initial={{ width: "0%" }}
                animate={{ width: `${compatibilityPercentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <p className="text-xs text-[#ECEAF6]/60 mt-2">
              Your compatibility will be revealed as you progress through the
              dungeon together.
            </p>
          </div>

          {/* Start Button */}
          <div className="flex justify-center mt-6">
            <Button
              onClick={onStart}
              disabled={!allReady}
              className={`w-full max-w-xs py-6 text-lg ${allReady ? "bg-gradient-to-r from-[#FF3FA4] to-[#7A5CFF] hover:opacity-90" : "bg-[#222230] text-[#ECEAF6]/40 cursor-not-allowed"}`}
            >
              {allReady ? (
                <>
                  Begin Adventure <ArrowRight className="ml-2" size={18} />
                </>
              ) : (
                "Waiting for all players..."
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Animated Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1]">
        <motion.div
          className="absolute top-[20%] left-[10%] w-32 h-32 rounded-full bg-[#FF3FA4]/10 blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        />
        <motion.div
          className="absolute bottom-[30%] right-[15%] w-40 h-40 rounded-full bg-[#0FF0FC]/10 blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            repeatType: "reverse",
            delay: 1,
          }}
        />
        <motion.div
          className="absolute top-[60%] left-[30%] w-36 h-36 rounded-full bg-[#7A5CFF]/10 blur-3xl"
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            repeatType: "reverse",
            delay: 2,
          }}
        />
      </div>
    </div>
  );
}
