"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, MessageSquare, Clock } from "lucide-react";

interface Choice {
  id: string;
  label: string;
  nextRoomId?: string;
}

interface Question {
  id: string;
  prompt: string;
  type: "multiple-choice" | "slider" | "text";
  options?: string[];
  required: boolean;
}

interface DungeonRoomProps {
  roomId?: string;
  title?: string;
  narration?: string;
  artworkUrl?: string;
  questions?: Question[];
  choices?: Choice[];
  progress?: number;
  totalRooms?: number;
  currentRoomIndex?: number;
  isDuoMode?: boolean;
  partnerName?: string;
  onAnswer?: (questionId: string, answer: any) => void;
  onChoiceSelect?: (choiceId: string) => void;
  onComplete?: () => void;
}

const DungeonRoom = ({
  roomId = "starter-room-1",
  title = "The Entrance Hall",
  narration = "You stand before an ancient doorway, its surface etched with mysterious symbols that pulse with an otherworldly glow. The air around you feels charged with possibility, as if the very fabric of reality is waiting for your decision.",
  artworkUrl = "https://images.unsplash.com/photo-1604519357486-d679e6c4fd2f?w=1200&q=80",
  questions = [
    {
      id: "q1",
      prompt: "What draws you most to this mysterious doorway?",
      type: "multiple-choice",
      options: [
        "The promise of adventure beyond",
        "The beauty of the ancient craftsmanship",
        "The secrets it might reveal about yourself",
        "The potential to meet someone special inside",
      ],
      required: true,
    },
  ],
  choices = [
    {
      id: "c1",
      label: "Step boldly through the doorway",
      nextRoomId: "room-2",
    },
    {
      id: "c2",
      label: "Examine the symbols more carefully first",
      nextRoomId: "room-3",
    },
  ],
  progress = 10,
  totalRooms = 10,
  currentRoomIndex = 1,
  isDuoMode = false,
  partnerName = "Mystery Partner",
  onAnswer = () => {},
  onChoiceSelect = () => {},
  onComplete = () => {},
}: DungeonRoomProps) => {
  const [isNarrationComplete, setIsNarrationComplete] = useState(false);
  const [displayedNarration, setDisplayedNarration] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, any>>(
    {},
  );
  const [canProceed, setCanProceed] = useState(false);

  // Typing effect for narration
  useEffect(() => {
    let index = 0;
    setDisplayedNarration("");

    const typingInterval = setInterval(() => {
      if (index < narration.length) {
        setDisplayedNarration((prev) => prev + narration.charAt(index));
        index++;
      } else {
        clearInterval(typingInterval);
        setIsNarrationComplete(true);
      }
    }, 30); // Speed of typing

    return () => clearInterval(typingInterval);
  }, [narration]);

  // Check if user can proceed (all required questions answered)
  useEffect(() => {
    const requiredQuestions = questions.filter((q) => q.required);
    const allRequiredAnswered = requiredQuestions.every(
      (q) => selectedAnswers[q.id],
    );
    setCanProceed(allRequiredAnswered);
  }, [selectedAnswers, questions]);

  const handleAnswerSelect = (questionId: string, answer: any) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
    onAnswer(questionId, answer);
  };

  const handleChoiceSelect = (choiceId: string) => {
    onChoiceSelect(choiceId);
  };

  const skipNarration = () => {
    setDisplayedNarration(narration);
    setIsNarrationComplete(true);
  };

  return (
    <div className="w-full h-full min-h-[700px] flex flex-col bg-[#0A0A0B] text-[#ECEAF6] p-4">
      {/* Room header with progress */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#FF3FA4]">{title}</h2>
          <p className="text-sm text-[#ECEAF6]/70">
            Room {currentRoomIndex} of {totalRooms}
          </p>
        </div>

        {isDuoMode && (
          <Badge
            variant="outline"
            className="bg-[#111118] border-[#7A5CFF] text-[#7A5CFF]"
          >
            Duo Mode with {partnerName}
          </Badge>
        )}
      </div>

      <Progress value={progress} className="mb-6" />

      {/* Main content area */}
      <div className="flex flex-col md:flex-row gap-6 flex-grow">
        {/* Artwork section */}
        <div className="w-full md:w-1/2 h-[300px] md:h-auto rounded-lg overflow-hidden">
          <img
            src={artworkUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Narration and interaction section */}
        <div className="w-full md:w-1/2 flex flex-col">
          <Card className="flex-grow bg-[#111118] border-[#0FF0FC]/20">
            <CardContent className="p-6">
              {/* Narration with typing effect */}
              <div className="min-h-[150px] mb-6">
                <p className="text-[#ECEAF6] leading-relaxed">
                  {displayedNarration}
                  {!isNarrationComplete && (
                    <span className="animate-pulse text-[#0FF0FC]">|</span>
                  )}
                </p>

                {!isNarrationComplete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={skipNarration}
                    className="mt-2 text-[#0FF0FC] hover:text-[#0FF0FC]/80 hover:bg-[#0FF0FC]/10"
                  >
                    <Clock className="mr-1 h-3 w-3" /> Skip
                  </Button>
                )}
              </div>

              <AnimatePresence>
                {isNarrationComplete && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Questions section */}
                    {questions.length > 0 && (
                      <div className="mb-6">
                        <h3 className="text-lg font-medium mb-4 text-[#0FF0FC]">
                          {questions.length > 1 ? "Questions" : "Question"}
                        </h3>

                        <div className="space-y-4">
                          {questions.map((question) => (
                            <div key={question.id} className="space-y-2">
                              <p className="font-medium">
                                {question.prompt}
                                {question.required && (
                                  <span className="text-[#FF3FA4] ml-1">*</span>
                                )}
                              </p>

                              {question.type === "multiple-choice" &&
                                question.options && (
                                  <div className="grid grid-cols-1 gap-2">
                                    {question.options.map((option, index) => (
                                      <Button
                                        key={index}
                                        variant={
                                          selectedAnswers[question.id] ===
                                          option
                                            ? "default"
                                            : "outline"
                                        }
                                        className={`justify-start text-left ${selectedAnswers[question.id] === option ? "bg-[#7A5CFF] hover:bg-[#7A5CFF]/90" : "hover:bg-[#111118] hover:text-[#7A5CFF]"}`}
                                        onClick={() =>
                                          handleAnswerSelect(
                                            question.id,
                                            option,
                                          )
                                        }
                                      >
                                        {option}
                                      </Button>
                                    ))}
                                  </div>
                                )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <Separator className="my-4 bg-[#ECEAF6]/10" />

                    {/* Choices section */}
                    <div>
                      <h3 className="text-lg font-medium mb-4 text-[#FF3FA4]">
                        What will you do?
                      </h3>

                      <div className="space-y-3">
                        {choices.map((choice) => (
                          <Button
                            key={choice.id}
                            variant="outline"
                            className="w-full justify-between border-[#FF3FA4]/30 hover:bg-[#FF3FA4]/10 hover:text-[#FF3FA4] disabled:opacity-50"
                            onClick={() => handleChoiceSelect(choice.id)}
                            disabled={!canProceed}
                          >
                            {choice.label}
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Button>
                        ))}
                      </div>

                      {!canProceed && questions.some((q) => q.required) && (
                        <p className="text-sm text-[#FF3FA4] mt-2">
                          Please answer all required questions to proceed
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {isDuoMode && (
            <div className="mt-4 p-3 bg-[#111118] rounded-lg border border-[#7A5CFF]/30">
              <div className="flex items-center">
                <MessageSquare className="h-4 w-4 text-[#7A5CFF] mr-2" />
                <p className="text-sm text-[#ECEAF6]/80">
                  {partnerName} is typing...
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DungeonRoom;
