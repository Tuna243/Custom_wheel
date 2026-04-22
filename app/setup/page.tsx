'use client';

import React, { useState, useEffect } from 'react';
import { Prize, DEFAULT_PRIZES } from '@/lib/types';
import {
  loadPrizes,
  savePrizes,
  validatePrizes,
  exportToCSV,
  importFromCSV,
  downloadFile,
} from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

export default function SetupPage() {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load prizes on mount
  useEffect(() => {
    const loaded = loadPrizes();
    if (loaded.length > 0) {
      setPrizes(loaded);
    } else {
      setPrizes(DEFAULT_PRIZES);
    }
  }, []);

  const handlePrizeChange = (id: string, field: keyof Prize, value: string | number) => {
    setPrizes(prizes.map(p =>
      p.id === id
        ? { ...p, [field]: typeof value === 'string' ? (field === 'name' ? value : parseFloat(value) || 0) : value }
        : p
    ));
    setError('');
  };

  const handleAddPrize = () => {
    const newPrize: Prize = {
      id: Date.now().toString(),
      name: 'Giải thưởng mới',
      quantity: 0,
      percentage: 0,
    };
    setPrizes([...prizes, newPrize]);
  };

  const handleRemovePrize = (id: string) => {
    if (prizes.length > 1) {
      setPrizes(prizes.filter(p => p.id !== id));
      setError('');
    }
  };

  const handleSave = () => {
    const validation = validatePrizes(prizes);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    savePrizes(prizes);
    setSuccess('Cấu hình đã được lưu!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleReset = () => {
    if (confirm('Bạn có chắc muốn đặt lại về giải thưởng mặc định?')) {
      setPrizes(DEFAULT_PRIZES);
      setError('');
      setSuccess('Đã đặt lại thành mặc định!');
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const handleExport = () => {
    const csv = exportToCSV(prizes);
    downloadFile(csv, 'wheel_prizes.csv');
    setSuccess('Đã tải xuống cấu hình!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const csv = event.target?.result as string;
      const result = importFromCSV(csv);

      if (result.error) {
        setError(result.error);
        return;
      }

      setPrizes(result.prizes);
      setSuccess('Đã nhập cấu hình!');
      setTimeout(() => setSuccess(''), 3000);
    };

    reader.readAsText(file);
  };

  const totalPercentage = prizes.reduce((sum, p) => sum + p.percentage, 0);

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Cấu hình Wheel</h1>
            <p className="text-gray-600">Chỉnh sửa giải thưởng và tỷ lệ quay</p>
          </div>
          <Link href="/spin">
            <Button className="bg-indigo-600 hover:bg-indigo-700">Đi đến Quay</Button>
          </Link>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="p-4 bg-white">
            <p className="text-sm text-gray-600 mb-1">Số giải thưởng</p>
            <p className="text-3xl font-bold text-indigo-600">{prizes.length}</p>
          </Card>
          <Card className="p-4 bg-white">
            <p className="text-sm text-gray-600 mb-1">Tổng tỷ lệ %</p>
            <p className={`text-3xl font-bold ${Math.abs(totalPercentage - 100) < 0.1 ? 'text-green-600' : 'text-red-600'}`}>
              {totalPercentage.toFixed(2)}%
            </p>
          </Card>
        </div>

        {/* Table */}
        <Card className="p-6 bg-white mb-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 w-32">STT</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700 flex-1">Giải thưởng</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 w-24">Số lượng</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 w-24">Tỷ lệ %</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 w-20">Xoá</th>
              </tr>
            </thead>
            <tbody>
              {prizes.map((prize, idx) => (
                <tr key={prize.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-600">{idx + 1}</td>
                  <td className="py-3 px-4">
                    <Input
                      type="text"
                      value={prize.name}
                      onChange={(e) => handlePrizeChange(prize.id, 'name', e.target.value)}
                      className="w-full"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <Input
                      type="number"
                      value={prize.quantity}
                      onChange={(e) => handlePrizeChange(prize.id, 'quantity', parseInt(e.target.value))}
                      className="w-full text-center"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <Input
                      type="number"
                      step="0.1"
                      value={prize.percentage}
                      onChange={(e) => handlePrizeChange(prize.id, 'percentage', parseFloat(e.target.value))}
                      className="w-full text-center"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleRemovePrize(prize.id)}
                      disabled={prizes.length === 1}
                      className="text-red-600 hover:text-red-800 disabled:text-gray-300 disabled:cursor-not-allowed"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <Button
            onClick={handleAddPrize}
            variant="outline"
            className="border-indigo-600 text-indigo-600 hover:bg-indigo-50"
          >
            + Thêm giải thưởng
          </Button>
          <Button
            onClick={handleSave}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Lưu cấu hình
          </Button>
          <Button
            onClick={handleReset}
            variant="outline"
            className="border-orange-600 text-orange-600 hover:bg-orange-50"
          >
            Đặt lại mặc định
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            Tải xuống CSV
          </Button>
          <label>
            <Button
              as="span"
              variant="outline"
              className="border-purple-600 text-purple-600 hover:bg-purple-50 cursor-pointer"
            >
              Nhập từ CSV
            </Button>
            <input
              type="file"
              accept=".csv"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>

        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-gray-700">
          <p className="font-semibold mb-2">Hướng dẫn:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Tổng tỷ lệ phải bằng 100%</li>
            <li>Tỷ lệ càng cao, khả năng trúng càng cao</li>
            <li>Lưu cấu hình trước khi đi đến trang quay</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
