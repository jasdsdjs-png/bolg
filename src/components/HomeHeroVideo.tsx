"use client";

import { useEffect, useRef, useState } from "react";

type HeroSlide = {
  src: string;
  label: string;
};

type VideoSlot = HeroSlide & {
  index: number;
};

const SLIDE_INTERVAL_MS = 6000;
const FADE_MS = 1400;

function getSlideSlot(slides: HeroSlide[], index: number): VideoSlot {
  const normalizedIndex = slides.length === 0 ? 0 : index % slides.length;
  const slide = slides[normalizedIndex] ?? { src: "", label: "" };

  return {
    ...slide,
    index: normalizedIndex,
  };
}

export function HomeHeroVideo({ slides }: { slides: HeroSlide[] }) {
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [slots, setSlots] = useState<[VideoSlot, VideoSlot]>(() => [
    getSlideSlot(slides, 0),
    getSlideSlot(slides, 1),
  ]);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const loadedSrcRefs = useRef<Array<string | undefined>>([]);
  const activeSlotRef = useRef<0 | 1>(activeSlot);
  const slotsRef = useRef<[VideoSlot, VideoSlot]>(slots);
  const transitionTimeoutRef = useRef<number | null>(null);
  const isTransitioningRef = useRef(isTransitioning);

  const inactiveSlot = activeSlot === 0 ? 1 : 0;
  const canRotate = slides.length > 1;

  useEffect(() => {
    activeSlotRef.current = activeSlot;
  }, [activeSlot]);

  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);

  useEffect(() => {
    isTransitioningRef.current = isTransitioning;
  }, [isTransitioning]);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) {
        return;
      }

      const slot = slots[index];
      if (!slot || loadedSrcRefs.current[index] === slot.src) {
        return;
      }

      loadedSrcRefs.current[index] = slot.src;
      video.load();

      if (index === activeSlot) {
        video.play().catch(() => undefined);
      }
    });
  }, [activeSlot, slots]);

  useEffect(() => {
    if (!canRotate) {
      return;
    }

    const rotate = () => {
      if (isTransitioningRef.current) {
        return;
      }

      const currentActiveSlot = activeSlotRef.current;
      const currentInactiveSlot = currentActiveSlot === 0 ? 1 : 0;
      const incomingVideo = videoRefs.current[currentInactiveSlot];
      const outgoingVideo = videoRefs.current[currentActiveSlot];
      const incomingSlot = slotsRef.current[currentInactiveSlot];

      if (!incomingVideo || !incomingSlot) {
        return;
      }

      isTransitioningRef.current = true;
      incomingVideo.currentTime = 0;
      incomingVideo.play().catch(() => undefined);
      setIsTransitioning(true);

      transitionTimeoutRef.current = window.setTimeout(() => {
        const nextSlot = getSlideSlot(slides, incomingSlot.index + 1);

        outgoingVideo?.pause();
        incomingVideo.play().catch(() => undefined);
        setActiveSlot(currentInactiveSlot);
        setIsTransitioning(false);
        isTransitioningRef.current = false;

        activeSlotRef.current = currentInactiveSlot;
        setSlots((currentSlots) => {
          const updatedSlots: [VideoSlot, VideoSlot] = [...currentSlots];
          updatedSlots[currentActiveSlot] = nextSlot;
          slotsRef.current = updatedSlots;
          return updatedSlots;
        });
      }, FADE_MS);
    };

    const interval = window.setInterval(rotate, SLIDE_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [canRotate, slides]);

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isTransitioning) {
      videoRefs.current[activeSlot]?.play().catch(() => undefined);
      videoRefs.current[inactiveSlot]?.pause();
    }
  }, [activeSlot, inactiveSlot, isTransitioning]);

  if (slides.length === 0) {
    return <div className="absolute inset-0 bg-zinc-950" />;
  }

  return (
    <div className="absolute inset-0 bg-zinc-950">
      {slots.map((slot, index) => {
        const isOutgoing = isTransitioning && index === activeSlot;
        const isIncoming = isTransitioning && index === inactiveSlot;
        const isVisible = (!isTransitioning && index === activeSlot) || isIncoming;

        return (
          <video
            ref={(node) => {
              videoRefs.current[index] = node;
            }}
            key={index}
            aria-label={slot.label}
            className={`absolute inset-0 h-full w-full object-cover object-[center_28%] transition-[opacity,transform] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isVisible ? "scale-100 opacity-100" : "scale-[1.025] opacity-0"
            } ${isOutgoing ? "scale-[1.015] opacity-0" : ""}`}
            autoPlay={index === activeSlot}
            loop
            muted
            playsInline
            preload="auto"
            src={slot.src}
            aria-hidden={!isVisible}
          />
        );
      })}
    </div>
  );
}
