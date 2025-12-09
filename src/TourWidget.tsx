import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  arrow,
  FloatingArrow,
} from "@floating-ui/react";
import { motion, AnimatePresence } from "framer-motion";

// Initialize Supabase (Use your ANON key here - it's public safe)
const supabase = createClient(
  "https://iyxfactxfzgafdmoemkn.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml5eGZhY3R4ZnpnYWZkbW9lbWtuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMjM1MjEsImV4cCI6MjA4MDc5OTUyMX0.fdHNoS-xE3zb5fqbLbWczFu3h6tzzlNAFBUyZTHBsEs"
);

interface Step {
  title: string;
  content: string;
  target_id: string;
}

export default function TourWidget({ tourId }: { tourId: string }) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  // --- 1. Fetch Tour Data ---
  useEffect(() => {
    async function fetchTour() {
      const { data: stepsData, error } = await supabase
        .from("steps")
        .select("*")
        .eq("tour_id", tourId)
        .order("step_order", { ascending: true });

      if (!error && stepsData && stepsData.length > 0) {
        setSteps(stepsData);
        setIsVisible(true);
      }
      setLoading(false);
    }
    fetchTour();
  }, [tourId]);

  // --- 2. Floating UI Setup ---
  const currentStep = steps[currentStepIndex];

  // Find the HTML element on the user's page
  const targetElement = currentStep
    ? document.querySelector(currentStep.target_id)
    : null;

  const arrowRef = React.useRef(null);

  const { refs, floatingStyles, context } = useFloating({
    placement: "bottom",
    middleware: [offset(15), flip(), shift(), arrow({ element: arrowRef })],
    whileElementsMounted: autoUpdate,
  });

  // CRITICAL FIX 1: Explicitly set the reference when the target changes
  useEffect(() => {
    if (targetElement) {
      refs.setReference(targetElement);
    }
  }, [targetElement, refs]);

  // Scroll to element when step changes
  useEffect(() => {
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentStepIndex, targetElement]);

  // --- Handlers ---
  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setIsVisible(false);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleSkip = () => setIsVisible(false);

  if (loading || !isVisible || !currentStep || !targetElement) return null;

  return (
    <AnimatePresence mode="wait">
      {/* CRITICAL FIX 2: Wrapper div handles Position (Floating UI) */}
      <div
        ref={refs.setFloating}
        style={{
          ...floatingStyles,
          zIndex: 99999, // Ensure it's on top
          pointerEvents: "none", // Allow clicks to pass through the wrapper area
        }}
      >
        {/* Inner motion.div handles Animation (Framer Motion) */}
        <motion.div
          key={currentStepIndex} // This forces a re-render animation on step change
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          style={{
            pointerEvents: "auto", // Re-enable clicks for the card itself
            background: "white",
            width: "300px",
            padding: "16px",
            borderRadius: "8px",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
            fontFamily: "sans-serif",
            border: "1px solid #e2e8f0",
          }}
        >
          <FloatingArrow ref={arrowRef} context={context} fill="#ffffff" />

          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
            }}
          >
            <span
              style={{ fontWeight: "bold", fontSize: "14px", color: "#1e293b" }}
            >
              {currentStep.title}
            </span>
            <button
              onClick={handleSkip}
              style={{
                border: "none",
                background: "none",
                cursor: "pointer",
                fontSize: "16px",
                color: "#94a3b8",
              }}
            >
              &times;
            </button>
          </div>

          {/* Content */}
          <div
            style={{
              fontSize: "14px",
              color: "#475569",
              marginBottom: "16px",
              lineHeight: "1.5",
            }}
          >
            {currentStep.content}
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontSize: "12px", color: "#94a3b8" }}>
              {currentStepIndex + 1} of {steps.length}
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              {currentStepIndex > 0 && (
                <button
                  onClick={handleBack}
                  style={{
                    background: "#f1f5f9",
                    color: "#475569",
                    border: "1px solid #e2e8f0",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "13px",
                    cursor: "pointer",
                    fontWeight: 500,
                  }}
                >
                  Back
                </button>
              )}
              <button
                onClick={handleNext}
                style={{
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  fontSize: "13px",
                  cursor: "pointer",
                  fontWeight: 500,
                  boxShadow: "0 2px 4px rgba(37, 99, 235, 0.2)",
                }}
              >
                {currentStepIndex === steps.length - 1 ? "Finish" : "Next"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
