"use client"

import { useState } from "react"
import {
  Button,
  Input,
  Card,
  Badge,
  Modal,
  ModalBody,
  ModalFooter,
  ConfirmDialog,
  Skeleton,
  EmptyState,
  showToast,
} from "@/components/ui"
import { Package, Search, Plus, Trash2 } from "lucide-react"

export default function PreviewPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

  return (
    <div className="min-h-screen bg-pos-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-pos-gray-900 mb-1">
            UI Components Preview
          </h1>
          <p className="text-sm text-pos-gray-500">
            Halaman untuk preview & test UI Apto
          </p>
        </div>

        {/* BUTTONS */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Buttons</h2>
          <Card>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button variant="primary">Primary</Button>
                <Button variant="success">Success</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
              </div>

              <div className="flex flex-wrap gap-2 items-end">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
                <Button variant="primary">
                  <Plus className="w-4 h-4" />
                  With Icon
                </Button>
              </div>

              <Button fullWidth variant="success" size="lg">
                Full Width Button
              </Button>
            </div>
          </Card>
        </section>

        {/* INPUTS */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Inputs</h2>
          <Card>
            <div className="space-y-4">
              <Input
                label="Nama Produk"
                placeholder="Contoh: Indomie Goreng"
              />

              <Input
                label="Cari Produk"
                placeholder="Ketik nama atau barcode..."
                leftIcon={<Search className="w-4 h-4" />}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />

              <Input
                label="Harga Jual"
                type="number"
                placeholder="0"
                helperText="Dalam Rupiah, tanpa titik atau koma"
              />

              <Input
                label="Email"
                type="email"
                placeholder="email@contoh.com"
                error="Email tidak valid"
              />

              <Input
                label="Disabled Input"
                value="Tidak bisa diedit"
                disabled
              />
            </div>
          </Card>
        </section>

        {/* BADGES */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Badges</h2>
          <Card>
            <div className="flex flex-wrap gap-2">
              <Badge variant="aktif">Aktif</Badge>
              <Badge variant="trial">Trial</Badge>
              <Badge variant="grace">Grace Period</Badge>
              <Badge variant="locked">Terkunci</Badge>
              <Badge variant="aman">Stok Aman</Badge>
              <Badge variant="menipis">Stok Menipis</Badge>
              <Badge variant="habis">Habis</Badge>
              <Badge variant="neutral">Neutral</Badge>
              <Badge variant="info">Info</Badge>
            </div>
          </Card>
        </section>

        {/* CARDS */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Cards</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Card>
              <p className="font-medium">Static Card</p>
              <p className="text-sm text-pos-gray-500 mt-1">
                Tidak interaktif
              </p>
            </Card>

            <Card interactive onClick={() => showToast.info("Card diklik!")}>
              <p className="font-medium">Interactive Card</p>
              <p className="text-sm text-pos-gray-500 mt-1">
                Klik untuk feedback
              </p>
            </Card>

            <Card padding="lg">
              <p className="font-medium">Padding Large</p>
              <p className="text-sm text-pos-gray-500 mt-1">
                Padding lebih besar
              </p>
            </Card>
          </div>
        </section>

        {/* MODALS */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Modals & Dialogs</h2>
          <Card>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setModalOpen(true)}>Buka Modal</Button>
              <Button
                variant="danger"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="w-4 h-4" />
                Hapus (Confirm)
              </Button>
            </div>
          </Card>
        </section>

        {/* TOASTS */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Toasts</h2>
          <Card>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="success"
                onClick={() => showToast.success("Transaksi berhasil!")}
              >
                Show Success
              </Button>
              <Button
                variant="danger"
                onClick={() => showToast.error("Gagal menyimpan")}
              >
                Show Error
              </Button>
              <Button
                onClick={() => showToast.warning("Stok Aqua tinggal 3 pcs")}
              >
                Show Warning
              </Button>
              <Button
                variant="ghost"
                onClick={() => showToast.info("Data disinkronkan")}
              >
                Show Info
              </Button>
            </div>
          </Card>
        </section>

        {/* SKELETON */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Skeleton Loading</h2>
          <Card>
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </Card>
        </section>

        {/* EMPTY STATE */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Empty State</h2>
          <Card padding="none">
            <EmptyState
              icon={<Package className="w-12 h-12" />}
              title="Belum ada produk"
              description="Tambahkan produk pertama untuk mulai berjualan."
              action={
                <Button>
                  <Plus className="w-4 h-4" />
                  Tambah Produk
                </Button>
              }
            />
          </Card>
        </section>
      </div>

      {/* Modal Example */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Contoh Modal"
      >
        <ModalBody>
          <p className="text-sm text-pos-gray-700 leading-relaxed">
            Ini adalah contoh modal. Di mobile, modal muncul dari bawah
            sebagai bottom sheet. Di tablet/desktop, modal muncul di
            tengah layar dengan fade animation.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Batal
          </Button>
          <Button onClick={() => setModalOpen(false)}>Konfirmasi</Button>
        </ModalFooter>
      </Modal>

      {/* Confirm Dialog Example */}
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          showToast.success("Produk berhasil dihapus")
          setConfirmOpen(false)
        }}
        title="Hapus produk ini?"
        description="Indomie Goreng akan dihapus dan tidak bisa dikembalikan."
        confirmText="Ya, Hapus"
        cancelText="Batal"
      />
    </div>
  )
}
