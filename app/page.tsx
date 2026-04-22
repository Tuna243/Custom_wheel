'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-pink-600/20"></div>

        <div className="relative max-w-6xl mx-auto px-6 py-20 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Wheel Spin Trúng Thưởng
          </h1>
          <p className="text-xl text-gray-700 mb-12 max-w-2xl mx-auto">
            Ứng dụng quay số may mắn với cấu hình giải thưởng linh hoạt. Thêm, chỉnh sửa giải thưởng và quay ngay!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/spin">
              <Button className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white text-lg px-8 py-6">
                Quay Ngay
              </Button>
            </Link>
            <Link href="/setup">
              <Button
                variant="outline"
                className="border-indigo-600 text-indigo-600 hover:bg-indigo-50 text-lg px-8 py-6"
              >
                Cấu hình Giải Thưởng
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-8 bg-white hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">⚙️</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Cấu hình Dễ Dàng</h3>
            <p className="text-gray-600">
              Thêm, chỉnh sửa giải thưởng và đặt tỷ lệ trúng thưởng một cách dễ dàng
            </p>
          </Card>

          <Card className="p-8 bg-white hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">✨</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Động Cơ Quay Mềm Mại</h3>
            <p className="text-gray-600">
              Hiệu ứng quay smooth với âm thanh thú vị, tạo trải nghiệm hấp dẫn
            </p>
          </Card>

          <Card className="p-8 bg-white hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Lịch Sử & Xuất Nhập</h3>
            <p className="text-gray-600">
              Theo dõi lịch sử quay, xuất/nhập cấu hình CSV để chia sẻ hoặc sao lưu
            </p>
          </Card>
        </div>
      </div>

      {/* How to Use Section */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Hướng Dẫn Sử Dụng</h2>

        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-indigo-600 text-white font-bold">
              1
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-1">Cấu hình Giải Thưởng</h4>
              <p className="text-gray-600">
                Truy cập trang Cấu hình, thêm các giải thưởng, đặt số lượng và tỷ lệ (%). Đảm bảo tổng tỷ lệ = 100%
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-purple-600 text-white font-bold">
              2
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-1">Lưu Cấu hình</h4>
              <p className="text-gray-600">
                Click "Lưu cấu hình" để lưu các thay đổi vào LocalStorage
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-pink-600 text-white font-bold">
              3
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-1">Quay Trúng Thưởng</h4>
              <p className="text-gray-600">
                Truy cập trang Quay, click "QUAY NGAY", nhìn wheel quay và chờ kết quả. Âm thanh sẽ phát khi trúng!
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-red-600 text-white font-bold">
              4
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-1">Chia Sẻ & Sao Lưu</h4>
              <p className="text-gray-600">
                Xuất cấu hình dưới dạng CSV để chia sẻ hoặc sao lưu, nhập CSV để khôi phục
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 bg-white/50">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center text-gray-600">
          <p>Wheel Spin © 2024 - Ứng dụng quay số may mắn online</p>
        </div>
      </div>
    </main>
  );
}
