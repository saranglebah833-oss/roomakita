"use client";

import React, { useState } from "react";
import { StageStatus } from "@prisma/client";
import { STAGES_LIST } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Check, ShieldCheck, ArrowRight, ArrowLeft, Clock } from "lucide-react";

interface StageStepperProps {
  currentStage: StageStatus;
  transactionId?: string;
  isInteractive?: boolean;
  onStageChange?: (newStage: StageStatus) => void;
}

export function StageStepper({
  currentStage: initialStage,
  transactionId = "trx-88129",
  isInteractive = true,
  onStageChange,
}: StageStepperProps) {
  const [currentStage, setCurrentStage] = useState<StageStatus>(initialStage);
  const [loading, setLoading] = useState(false);

  const currentIndex = STAGES_LIST.findIndex((s) => s.key === currentStage);
  const currentStep = STAGES_LIST[currentIndex] || STAGES_LIST[0];

  const handleSetStage = async (targetStage: StageStatus) => {
    if (!isInteractive || loading) return;
    setLoading(true);
    setCurrentStage(targetStage);
    if (onStageChange) {
      onStageChange(targetStage);
    }
    try {
      await fetch(`/api/transactions/${transactionId}/stage`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nextStage: targetStage }),
      });
    } catch {
      // offline fallback
    } finally {
      setLoading(false);
    }
  };

  const advanceStage = () => {
    if (currentIndex < STAGES_LIST.length - 1) {
      handleSetStage(STAGES_LIST[currentIndex + 1].key);
    }
  };

  const retreatStage = () => {
    if (currentIndex > 0) {
      handleSetStage(STAGES_LIST[currentIndex - 1].key);
    }
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E2E8F0] gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#0F172A] tracking-tight uppercase">
            Pelacakan 8 Tahap Transaksi
          </span>
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA]">
            RoomaKita Escrow
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[#64748B]">Tahap Berjalan:</span>
          <span className="font-bold text-[#0091DA]">
            {currentStep.stepNumber}. {currentStep.title}
          </span>
        </div>
      </div>

      {/* Linear Step Tracker */}
      <div className="w-full overflow-x-auto pb-2">
        <div className="min-w-[680px] grid grid-cols-8 gap-2 relative">
          {/* Base connecting line */}
          <div className="absolute top-3.5 left-5 right-5 h-[2px] bg-[#E2E8F0] -z-0" />

          {/* Active progress fill */}
          <div
            className="absolute top-3.5 left-5 h-[2px] bg-[#0091DA] transition-all duration-200 -z-0"
            style={{
              width: `${(currentIndex / (STAGES_LIST.length - 1)) * 88}%`,
            }}
          />

          {STAGES_LIST.map((step, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            const isPending = idx > currentIndex;

            return (
              <button
                key={step.key}
                type="button"
                disabled={!isInteractive}
                onClick={() => handleSetStage(step.key)}
                className="flex flex-col items-center text-center z-10 group cursor-pointer disabled:cursor-default focus:outline-none"
              >
                {/* Step box (compact square with 6px radius) */}
                <div
                  className={cn(
                    "w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs transition-colors",
                    isCompleted && "bg-[#0099E5] text-white",
                    isCurrent && "bg-[#0F172A] text-white ring-2 ring-[#0099E5] ring-offset-1",
                    isPending && "bg-white border border-[#CBD5E1] text-[#64748B] hover:border-[#94A3B8]"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    <span>{step.stepNumber}</span>
                  )}
                </div>

                <span
                  className={cn(
                    "text-xs mt-2 font-medium leading-tight",
                    isCurrent && "font-bold text-[#0F172A]",
                    isCompleted && "font-semibold text-[#334155]",
                    isPending && "text-[#94A3B8]"
                  )}
                >
                  {step.title}
                </span>

                <span
                  className={cn(
                    "text-[10px] mt-0.5 truncate max-w-[80px]",
                    isCurrent && "text-[#0099E5] font-semibold",
                    isCompleted && "text-emerald-700 font-medium",
                    isPending && "text-[#94A3B8]"
                  )}
                >
                  {isCurrent ? "Aktif" : isCompleted ? "Lulus" : "Antre"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Callout Box */}
      <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-md bg-white border border-[#E2E8F0] text-[#0099E5] flex items-center justify-center shrink-0">
            {currentStep.stepNumber === 7 ? (
              <ShieldCheck className="w-4 h-4 text-[#0099E5]" />
            ) : (
              <Clock className="w-4 h-4 text-[#0099E5]" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0F172A]">
                Langkah {currentStep.stepNumber}: {currentStep.title}
              </span>
              {currentStep.stepNumber === 7 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 uppercase">
                  Four-Eyes Signoff
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-0.5 max-w-xl">
              {currentStep.fullDesc}
            </p>
          </div>
        </div>

        {isInteractive && (
          <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
            <button
              type="button"
              disabled={currentIndex === 0 || loading}
              onClick={retreatStage}
              className="px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali
            </button>
            <button
              type="button"
              disabled={currentIndex === STAGES_LIST.length - 1 || loading}
              onClick={advanceStage}
              className="px-3.5 py-1.5 rounded-md bg-[#0099E5] hover:bg-[#0084C7] text-white text-xs font-semibold disabled:opacity-40 flex items-center gap-1 cursor-pointer transition-colors"
            >
              Lanjutkan Tahap
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
