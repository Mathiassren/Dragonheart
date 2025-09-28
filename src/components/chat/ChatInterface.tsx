"use client";

import React, { useState, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { ScrollArea } from "../ui/scroll-area";
import { Send, MoreVertical, Flag, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  threadId?: string;
  matchUserId?: string;
  matchUsername?: string;
  matchAvatar?: string;
  currentUserId?: string;
  currentUserAvatar?: string;
  compatibilityScore?: number;
  dungeonName?: string;
}

const ChatInterface = ({
  threadId = "thread-1",
  matchUserId = "user-2",
  matchUsername = "DungeonMaster42",
  matchAvatar = "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  currentUserId = "user-1",
  currentUserAvatar = "https://api.dicebear.com/7.x/avataaars/svg?seed=Midnight",
  compatibilityScore = 78,
  dungeonName = "The Crystal Caverns",
}: ChatInterfaceProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      senderId: matchUserId,
      content: "Hey there! I really enjoyed our dungeon run together!",
      timestamp: new Date(Date.now() - 3600000),
    },
    {
      id: "2",
      senderId: currentUserId,
      content:
        "Same here! That riddle in the third room was tricky, but we figured it out!",
      timestamp: new Date(Date.now() - 3000000),
    },
    {
      id: "3",
      senderId: matchUserId,
      content:
        "I was impressed by your choice in the treasure room. Not many people would choose knowledge over gold!",
      timestamp: new Date(Date.now() - 2400000),
    },
  ]);

  const [newMessage, setNewMessage] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]",
      );
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message: Message = {
        id: `msg-${Date.now()}`,
        senderId: currentUserId,
        content: newMessage,
        timestamp: new Date(),
      };
      setMessages([...messages, message]);
      setNewMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Format timestamp to show only hours and minutes
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Get compatibility color based on score
  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return "text-[#0FF0FC]";
    if (score >= 65) return "text-[#7A5CFF]";
    return "text-[#FF3FA4]";
  };

  return (
    <Card className="w-full max-w-3xl mx-auto bg-[#111118] border-[#1a1a24] shadow-lg overflow-hidden">
      <CardHeader className="bg-[#0A0A0B] border-b border-[#1a1a24] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={matchAvatar} alt={matchUsername} />
              <AvatarFallback>
                {matchUsername.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-[#ECEAF6]">{matchUsername}</CardTitle>
              <div className="flex items-center mt-1 space-x-2">
                <Badge
                  variant="outline"
                  className={`${getCompatibilityColor(compatibilityScore)} border-current`}
                >
                  {compatibilityScore}% Match
                </Badge>
                <span className="text-xs text-[#ECEAF6]/60">
                  via {dungeonName}
                </span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-[#ECEAF6]/70 hover:text-[#ECEAF6] hover:bg-[#1a1a24]"
              >
                <MoreVertical size={18} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-[#111118] border-[#1a1a24]"
            >
              <DropdownMenuItem className="text-[#FF3FA4] focus:text-[#FF3FA4] cursor-pointer">
                <Flag size={16} className="mr-2" /> Report User
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[#FF3FA4] focus:text-[#FF3FA4] cursor-pointer">
                <ShieldAlert size={16} className="mr-2" /> Block User
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <ScrollArea className="h-[400px] p-4" ref={scrollAreaRef}>
        <div className="space-y-4 px-1">
          {messages.map((message) => {
            const isCurrentUser = message.senderId === currentUserId;
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex ${isCurrentUser ? "flex-row-reverse" : "flex-row"} items-end gap-2 max-w-[80%]`}
                >
                  <Avatar className="w-8 h-8">
                    <AvatarImage
                      src={isCurrentUser ? currentUserAvatar : matchAvatar}
                      alt={isCurrentUser ? "You" : matchUsername}
                    />
                    <AvatarFallback>
                      {isCurrentUser
                        ? "You"
                        : matchUsername.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={`rounded-2xl px-4 py-2 ${
                      isCurrentUser
                        ? "bg-[#7A5CFF]/20 text-[#ECEAF6]"
                        : "bg-[#1a1a24] text-[#ECEAF6]"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-[10px] text-[#ECEAF6]/50 mt-1">
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </ScrollArea>
      <Separator className="bg-[#1a1a24]" />
      <CardContent className="p-4">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            className="flex-1 bg-[#0A0A0B] border-[#1a1a24] text-[#ECEAF6] focus-visible:ring-[#7A5CFF]"
          />
          <Button
            onClick={handleSendMessage}
            size="icon"
            className="bg-[#7A5CFF] hover:bg-[#7A5CFF]/80 text-white"
            disabled={!newMessage.trim()}
          >
            <Send size={18} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChatInterface;
