'use client';

import { useEffect, useRef } from 'react';
import { TimerState } from '@/lib/timerUtils';
import { formatTime, calculateProgress } from '@/lib/timerUtils';
import { audioManager } from '@/lib/audioUtils';

interface AppleTimerDisplayProps {
  timeRemaining: number;
  totalTime: number;
  currentState: TimerState;
  isRunning: boolean;
  enableTicking?: boolean;
}

export function AppleTimerDisplay({ 
  timeRemaining, 
  totalTime, 
  currentState, 
  isRunning,
  enableTicking = false
}: AppleTimerDisplayProps) {
  const progress = calculateProgress(timeRemaining, totalTime);
  const lastSecondRef = useRef<number>(timeRemaining);

  // Handle ticking sound
  useEffect(() => {
    if (isRunning && enableTicking && timeRemaining !== lastSecondRef.current) {
      if (timeRemaining < lastSecondRef.current) {
        audioManager.playTick();
      }
      lastSecondRef.current = timeRemaining;
    }
  }, [timeRemaining, isRunning, enableTicking]);

  const getAppleColors = (state: TimerState) => {
    switch (state) {
      case 'work':
        return {
          body: '#ff6b6b',
          leaf: '#4ecdc4',
          shadow: '#ff5252',
          glow: 'rgba(255, 107, 107, 0.3)'
        };
      case 'shortBreak':
        return {
          body: '#4ecdc4',
          leaf: '#45b7aa',
          shadow: '#26a69a',
          glow: 'rgba(78, 205, 196, 0.3)'
        };
      case 'longBreak':
        return {
          body: '#5c7cfa',
          leaf: '#4c63d2',
          shadow: '#3b4cb8',
          glow: 'rgba(92, 124, 250, 0.3)'
        };
      default:
        return {
          body: '#94a3b8',
          leaf: '#64748b',
          shadow: '#475569',
          glow: 'rgba(148, 163, 184, 0.3)'
        };
    }
  };

  const colors = getAppleColors(currentState);
  const rotationAngle = isRunning ? (360 - (progress * 360)) : 0;

  return (
    <div className="relative flex items-center justify-center">
      {/* Background glow effect */}
      <div 
        className="absolute inset-0 rounded-full blur-3xl scale-150 transition-all duration-1000"
        style={{ 
          backgroundColor: colors.glow,
          opacity: isRunning ? 0.6 : 0.3 
        }}
      />
      
      {/* Apple Container */}
      <div className="relative">
        {/* Apple SVG */}
        <div className="relative w-80 h-80">
          <svg
            width="320"
            height="320"
            viewBox="0 0 320 320"
            className="absolute inset-0"
          >
            {/* Apple Body (Bottom Half) */}
            <path
              d="M160 280 C220 280 270 230 270 170 C270 140 260 115 240 100 L240 160 C240 200 205 230 160 230 C115 230 80 200 80 160 L80 100 C60 115 50 140 50 170 C50 230 100 280 160 280 Z"
              fill={colors.body}
              className="transition-colors duration-500"
            />

            {/* Apple Body (Top Half) - Rotates */}
            <g
              style={{
                transformOrigin: '160px 160px',
                transform: `rotate(${rotationAngle}deg)`,
                transition: isRunning ? 'none' : 'transform 0.5s ease-out'
              }}
            >
              <path
                d="M160 40 C115 40 80 75 80 120 L80 160 C80 200 115 230 160 230 C205 230 240 200 240 160 L240 120 C240 75 205 40 160 40 Z"
                fill={colors.body}
                className="transition-colors duration-500"
              />
              
              {/* Apple Leaf */}
              <ellipse
                cx="180"
                cy="50"
                rx="8"
                ry="20"
                fill={colors.leaf}
                className="transition-colors duration-500"
                style={{ transform: 'rotate(25deg)', transformOrigin: '180px 50px' }}
              />

              {/* Apple Stem */}
              <rect
                x="158"
                y="35"
                width="4"
                height="10"
                rx="2"
                fill="#8b5cf6"
                className="transition-colors duration-500"
              />
            </g>

            {/* Apple highlight */}
            <ellipse
              cx="140"
              cy="100"
              rx="15"
              ry="25"
              fill="rgba(255, 255, 255, 0.3)"
              className="transition-opacity duration-500"
              style={{ opacity: isRunning ? 0.4 : 0.2 }}
            />

            {/* Progress indicator dots around apple */}
            {Array.from({ length: 60 }, (_, i) => {
              const angle = (i * 6) - 90; // 6 degrees per dot, start from top
              const isActive = i <= (progress * 60 / 100);
              const radius = 140;
              const x = 160 + radius * Math.cos(angle * Math.PI / 180);
              const y = 160 + radius * Math.sin(angle * Math.PI / 180);
              
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={isActive ? "3" : "1.5"}
                  fill={isActive ? colors.body : "rgba(148, 163, 184, 0.3)"}
                  className="transition-all duration-300"
                  style={{
                    opacity: isActive ? 1 : 0.5,
                  }}
                />
              );
            })}
          </svg>

          {/* Time display overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div 
                className={`text-5xl font-bold font-mono tracking-tight transition-all duration-300 ${
                  isRunning ? 'scale-105' : 'scale-100'
                }`}
                style={{ 
                  color: colors.body,
                  textShadow: `0 2px 4px ${colors.shadow}40`
                }}
              >
                {formatTime(timeRemaining)}
              </div>
              
              {/* State indicator */}
              <div 
                className="mt-2 text-sm font-medium transition-colors duration-300"
                style={{ color: colors.body }}
              >
                {currentState === 'work' && 'Focus Time'}
                {currentState === 'shortBreak' && 'Short Break'}
                {currentState === 'longBreak' && 'Long Break'}
                {currentState === 'paused' && 'Paused'}
                {currentState === 'idle' && 'Ready to Start'}
              </div>

              {/* Running indicator with apple-themed pulse */}
              {isRunning && (
                <div className="mt-3 flex justify-center">
                  <div 
                    className="h-3 w-3 rounded-full animate-pulse"
                    style={{ 
                      backgroundColor: colors.body,
                      boxShadow: `0 0 6px ${colors.body}`
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Rotation animation indicators */}
        {isRunning && (
          <>
            {/* Subtle rotation trail */}
            <div 
              className="absolute inset-0 rounded-full animate-spin"
              style={{ 
                background: `conic-gradient(from 0deg, transparent, ${colors.glow}, transparent)`,
                animationDuration: '3s',
                opacity: 0.1
              }}
            />
            
            {/* Tick marks */}
            <div className="absolute inset-0">
              {Array.from({ length: 12 }, (_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-6 bg-current opacity-20"
                  style={{
                    color: colors.body,
                    top: '10px',
                    left: '50%',
                    transformOrigin: '50% 150px',
                    transform: `translateX(-50%) rotate(${i * 30}deg)`
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Ticking sound indicator */}
      {isRunning && enableTicking && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
          <div className="text-xs text-gray-500 animate-pulse">
            🔊 Ticking
          </div>
        </div>
      )}
    </div>
  );
}