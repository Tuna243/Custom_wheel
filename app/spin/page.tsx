'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Prize, SpinResult, DEFAULT_PRIZES } from '@/lib/types';
import {
  loadPrizes,
  loadSpinHistory,
  addSpinResult,
  calculateWinner,
} from '@/lib/storage';
import { WheelCanvas } from '@/components/wheel-canvas';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

export default function SpinPage() {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<{ prize: Prize; index: number } | null>(null);
  const [history, setHistory] = useState<SpinResult[]>([]);
  const [targetPrizeIndex, setTargetPrizeIndex] = useState(0);

  // Load prizes and history on mount
  useEffect(() => {
    const loaded = loadPrizes();
    setPrizes(loaded.length > 0 ? loaded : DEFAULT_PRIZES);
    setHistory(loadSpinHistory());
  }, []);

  const playSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch {
      // Audio not supported
    }
  }, []);

  const handleSpin = useCallback(() => {
    if (isSpinning || prizes.length === 0) return;

    // Predetermine the winner using weighted probability (respects configured percentages)
    const winner = calculateWinner(prizes);
    if (!winner) return;

    const winnerIndex = prizes.findIndex(p => p.id === winner.id);
    if (winnerIndex === -1) return;

    setTargetPrizeIndex(winnerIndex);
    setIsSpinning(true);
    setResult(null);

    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  }, [isSpinning, prizes]);

  // Handle Space key to spin
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isSpinning && prizes.length > 0) {
        e.preventDefault();
        handleSpin();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleSpin, isSpinning, prizes.length]);

  const handleSpinComplete = useCallback((winnerIndex: number) => {
    if (winnerIndex >= 0 && winnerIndex < prizes.length) {
      const winner = prizes[winnerIndex];

      playSound();

      const spinResult: SpinResult = {
        prizeId: winner.id,
        prizeName: winner.name,
        timestamp: Date.now(),
      };
      addSpinResult(spinResult);
      setHistory(prev => [...prev, spinResult].slice(-50));

      setResult({ prize: winner, index: winnerIndex });
    }

    setIsSpinning(false);
  }, [prizes, playSound]);

  const handleCloseModal = () => {
    setResult(null);
  };

  const handleResetHistory = () => {
    if (window.confirm('Bạn chắc chắn muốn xóa toàn bộ lịch sử quay?')) {
      setHistory([]);
      localStorage.removeItem('wheel_spin_history');
    }
  };

  if (prizes.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Chưa có giải thưởng</h1>
          <p className="text-gray-600 mb-6">Vui lòng cấu hình giải thưởng trước</p>
          <Link href="/setup">
            <Button className="bg-indigo-600 hover:bg-indigo-700">Đi đến Cấu hình</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Quay Trúng Thưởng</h1>
            <p className="text-gray-600">{prizes.length} giải thưởng</p>
          </div>
          <Link href="/setup">
            <Button variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50">
              Cấu hình
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Wheel Section */}
          <div className="lg:col-span-2">
            <Card className="p-8 bg-white flex flex-col items-center">
              <WheelCanvas
                prizes={prizes}
                isSpinning={isSpinning}
                targetPrizeIndex={targetPrizeIndex}
                onSpinComplete={handleSpinComplete}
              />

              <Button
                onClick={handleSpin}
                disabled={isSpinning}
                className="mt-8 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white text-lg px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isSpinning ? 'Đang quay...' : 'QUAY NGAY (Spacebar)'}
              </Button>
            </Card>
          </div>

          {/* History Section */}
          <div className="lg:col-span-1">
            <Card className="p-6 bg-white h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Lịch sử quay</h2>
                {history.length > 0 && (
                  <button
                    onClick={handleResetHistory}
                    className="text-sm px-3 py-1 bg-red-100 text-red-600 hover:bg-red-200 rounded transition-colors"
                  >
                    Xóa
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto space-y-2">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-sm">Chưa có lịch sử quay</p>
                ) : (
                  [...history].reverse().map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg text-sm"
                    >
                      <p className="font-semibold text-gray-900">{item.prizeName}</p>
                      <p className="text-gray-600 text-xs">
                        {new Date(item.timestamp).toLocaleTimeString('vi-VN')}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      {result && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full transform transition-all">
            <div className="text-center">
              <div className="mb-4 text-6xl">🎉</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Chúc mừng!</h2>
              <p className="text-gray-600 mb-6">Bạn đã trúng:</p>
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-6 mb-6">
                <p className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  {result.prize.name}
                </p>
              </div>
              <Button
                onClick={handleCloseModal}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
              >
                Quay tiếp
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
