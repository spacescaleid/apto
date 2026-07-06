"use client"

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts"
import { TrendingUp } from "lucide-react"
import { formatRupiah } from "@/lib/utils"
import type { LaporanData } from "@/hooks/useLaporan"

interface Props {
  data: LaporanData["dataGrafik"]
  periode: string
}

export function GrafikPenjualan({ data, periode }: Props) {
  // Format label untuk axis
  const chartData = data.map((d) => {
    const [year, month, day] = d.tanggal.split("-").map(Number)
    const date = new Date(year, month - 1, day)

    let label = ""

    if (periode === "hari-ini" || periode === "kemarin") {
      label = date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      })
    } else if (periode === "7-hari") {
      label = date.toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
      })
    } else {
      label = date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      })
    }

    return {
      ...d,
      label,
    }
  })

  const totalPenjualan = data.reduce((sum, d) => sum + d.penjualan, 0)
  const totalProfit = data.reduce((sum, d) => sum + d.profit, 0)

  if (totalPenjualan === 0) {
    return (
      <div className="bg-white rounded-xl border border-pos-gray-200 p-6">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-pos-gray-500" />
          <h2 className="font-semibold text-sm text-pos-gray-900">
            Grafik Penjualan
          </h2>
        </div>
        <p className="text-sm text-pos-gray-500 text-center py-8">
          Belum ada penjualan di periode ini
        </p>
      </div>
    )
  }

  // Kalau data cuma 1 hari, pakai Bar Chart
  const isSingleDay = data.length === 1

  return (
    <div className="bg-white rounded-xl border border-pos-gray-200 p-4">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-pos-primary-800" />
        <h2 className="font-semibold text-sm text-pos-gray-900">
          Grafik Penjualan & Profit
        </h2>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {isSingleDay ? (
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 5, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#6B7280" }}
                tickLine={false}
                axisLine={{ stroke: "#E5E7EB" }}
              />

              <YAxis
                tick={{ fontSize: 11, fill: "#6B7280" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => {
                  if (value >= 1000000)
                    return `${(value / 1000000).toFixed(1)}jt`
                  if (value >= 1000) return `${(value / 1000).toFixed(0)}k`
                  return value.toString()
                }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => {
                  const label = name === "penjualan" ? "Penjualan" : "Profit"
                  return [formatRupiah(value), label]
                }}
                labelStyle={{ color: "#111827", fontWeight: 600 }}
                cursor={{ fill: "rgba(0,0,0,0.03)" }}
              />

              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                iconType="circle"
                formatter={(value) =>
                  value === "penjualan" ? "Penjualan" : "Profit"
                }
              />

              <Bar
                dataKey="penjualan"
                fill="#1E40AF"
                name="penjualan"
                radius={[8, 8, 0, 0]}
                maxBarSize={80}
              />
              <Bar
                dataKey="profit"
                fill="#16A34A"
                name="profit"
                radius={[8, 8, 0, 0]}
                maxBarSize={80}
              />
            </BarChart>
          ) : (
            <AreaChart
              data={chartData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <defs>
                <linearGradient
                  id="colorPenjualan"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#1E40AF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#1E40AF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A34A" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#6B7280" }}
                tickLine={false}
                axisLine={{ stroke: "#E5E7EB" }}
              />

              <YAxis
                tick={{ fontSize: 11, fill: "#6B7280" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => {
                  if (value >= 1000000)
                    return `${(value / 1000000).toFixed(1)}jt`
                  if (value >= 1000) return `${(value / 1000).toFixed(0)}k`
                  return value.toString()
                }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => {
                  const label = name === "penjualan" ? "Penjualan" : "Profit"
                  return [formatRupiah(value), label]
                }}
                labelStyle={{ color: "#111827", fontWeight: 600 }}
              />

              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                iconType="circle"
                formatter={(value) =>
                  value === "penjualan" ? "Penjualan" : "Profit"
                }
              />

              <Area
                type="monotone"
                dataKey="penjualan"
                stroke="#1E40AF"
                strokeWidth={2}
                fill="url(#colorPenjualan)"
                name="penjualan"
              />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#16A34A"
                strokeWidth={2}
                fill="url(#colorProfit)"
                name="profit"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Ringkasan bawah grafik */}
      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-pos-gray-100">
        <div>
          <p className="text-11 text-pos-gray-500 mb-0.5">Total Penjualan</p>
          <p className="text-sm font-bold text-pos-primary-800 font-mono">
            {formatRupiah(totalPenjualan)}
          </p>
        </div>
        <div>
          <p className="text-11 text-pos-gray-500 mb-0.5">Total Profit</p>
          <p className="text-sm font-bold text-pos-green-700 font-mono">
            {formatRupiah(totalProfit)}
          </p>
        </div>
      </div>
    </div>
  )
}