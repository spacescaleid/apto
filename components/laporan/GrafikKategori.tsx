"use client"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { PieChart as PieIcon } from "lucide-react"
import { formatRupiah } from "@/lib/utils"
import type { LaporanData } from "@/hooks/useLaporan"

interface Props {
  data: LaporanData["dataKategori"]
}

const COLORS = [
  "#1E40AF", // primary blue
  "#16A34A", // green
  "#F59E0B", // amber
  "#DC2626", // red
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#06B6D4", // cyan
  "#84CC16", // lime
]

export function GrafikKategori({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-pos-gray-200 p-6">
        <div className="flex items-center gap-2 mb-3">
          <PieIcon className="w-4 h-4 text-pos-gray-500" />
          <h2 className="font-semibold text-sm text-pos-gray-900">
            Penjualan per Kategori
          </h2>
        </div>
        <p className="text-sm text-pos-gray-500 text-center py-8">
          Belum ada penjualan di periode ini
        </p>
      </div>
    )
  }

  const total = data.reduce((sum, d) => sum + d.total, 0)

  const chartData = data.map((d) => ({
    name: d.nama,
    value: d.total,
    jumlah: d.jumlah,
    persentase: total > 0 ? (d.total / total) * 100 : 0,
  }))

  return (
    <div className="bg-white rounded-xl border border-pos-gray-200 p-4">
      <div className="flex items-center gap-2 mb-4">
        <PieIcon className="w-4 h-4 text-pos-primary-800" />
        <h2 className="font-semibold text-sm text-pos-gray-900">
          Penjualan per Kategori
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Pie Chart */}
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                dataKey="value"
                labelLine={false}
                label={(props) => {
                  const persentase =
                    (props as unknown as { persentase?: number }).persentase ??
                    0
                  return persentase >= 5 ? `${persentase.toFixed(0)}%` : ""
                }}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value) => [
                  formatRupiah(Number(value ?? 0)),
                  "Total",
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend Detail */}
        <div className="space-y-2">
          {chartData.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2 py-1"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <p className="text-xs text-pos-gray-700 truncate">
                  {item.name}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-pos-gray-900 font-mono">
                  {formatRupiah(item.value)}
                </p>
                <p className="text-11 text-pos-gray-500">
                  {item.persentase.toFixed(1)}% · {item.jumlah}x
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}