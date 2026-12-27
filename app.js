const tableBody = document.getElementById('trxTableBody');
const searchInput = document.getElementById('searchInput');
const monthFilter = document.getElementById('monthFilter');
const resetMonthBtn = document.getElementById('resetMonthBtn');
const modal = document.getElementById('trxModal');
const deleteModal = document.getElementById('deleteModal');
const form = document.getElementById('trxForm');

let currentJenis = 'semua';
let latestData = [];
let deleteTargetId = null;

// Format Rupiah & Tanggal Indonesia
const formatRupiah = (n) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);

const formatTanggal = (tgl) =>
  new Date(tgl + 'T00:00:00').toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

// 1. Muat & Render Data + Grafik Rasio
async function loadData() {
  const url = `api.php?action=read&keyword=${encodeURIComponent(searchInput.value)}&jenis=${currentJenis}&bulan=${monthFilter.value}`;
  const res = await fetch(url);
  const result = await res.json();
  latestData = result.data;

  const { saldo, masuk, keluar, jumlah_transaksi } = result.stats;

  // Update Kartu Statistik
  document.getElementById('statSaldo').textContent = formatRupiah(saldo);
  document.getElementById('statMasuk').textContent = formatRupiah(masuk);
  document.getElementById('statKeluar').textContent = formatRupiah(keluar);
  document.getElementById('statCount').textContent = `${jumlah_transaksi} transaksi`;

  // Update Grafik Progress Bar Rasio Masuk vs Keluar
  const totalArus = masuk + keluar;
  const pctMasuk = totalArus > 0 ? Math.round((masuk / totalArus) * 100) : 50;
  const pctKeluar = totalArus > 0 ? 100 - pctMasuk : 50;

  document.getElementById('pctMasuk').textContent = `${totalArus > 0 ? pctMasuk : 0}%`;
  document.getElementById('pctKeluar').textContent = `${totalArus > 0 ? pctKeluar : 0}%`;
  document.getElementById('barMasuk').style.width = `${pctMasuk}%`;
  document.getElementById('barKeluar').style.width = `${pctKeluar}%`;

  // Render Tabel
  if (latestData.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-12 text-center text-slate-400">Tidak ada transaksi ditemukan untuk filter ini.</td></tr>`;
    return;
  }

  tableBody.innerHTML = latestData
    .map((item) => {
      const isMasuk = item.jenis === 'masuk';
      return `
        <tr class="transition hover:bg-slate-50/90">
          <td class="px-6 py-4 text-xs font-medium text-slate-500 whitespace-nowrap">${formatTanggal(item.tanggal)}</td>
          <td class="px-6 py-4 font-semibold text-slate-800">${escapeHtml(item.keterangan)}</td>
          <td class="px-6 py-4">
            <span class="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">${escapeHtml(item.kategori)}</span>
          </td>
          <td class="px-6 py-4 text-right font-mono text-xs font-bold whitespace-nowrap ${isMasuk ? 'text-emerald-600' : 'text-rose-600'}">
            ${isMasuk ? '+' : '-'} ${formatRupiah(item.nominal)}
          </td>
          <td class="px-6 py-4 text-right space-x-1 whitespace-nowrap">
            <button onclick='editTrx(${JSON.stringify(item)})' class="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-sky-600 hover:bg-sky-50 transition cursor-pointer">Edit</button>
            <button onclick="askDelete(${item.id})" class="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer">Hapus</button>
          </td>
        </tr>
      `;
    })
    .join('');
}

// 2. Simpan Transaksi (Tambah / Edit)
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('api.php?action=save', {
    method: 'POST',
    body: new FormData(form),
  });
  const result = await res.json();
  if (result.status === 'success') {
    closeModal();
    loadData();
    showToast(result.message);
  }
});

// 3. Modal Konfirmasi Hapus
function askDelete(id) {
  deleteTargetId = id;
  deleteModal.classList.replace('hidden', 'flex');
}

function closeDeleteModal() {
  deleteTargetId = null;
  deleteModal.classList.replace('flex', 'hidden');
}

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
  if (!deleteTargetId) return;
  const fd = new FormData();
  fd.append('id', deleteTargetId);
  const res = await fetch('api.php?action=delete', { method: 'POST', body: fd });
  const result = await res.json();
  if (result.status === 'success') {
    closeDeleteModal();
    loadData();
    showToast(result.message);
  }
});

// 4. Filter Jenis & Bulan
document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => {
      b.className = 'filter-btn rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer';
    });
    btn.className = 'filter-btn rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer';
    currentJenis = btn.dataset.jenis;
    loadData();
  });
});

monthFilter.addEventListener('change', () => {
  resetMonthBtn.classList.toggle('hidden', monthFilter.value === '');
  loadData();
});

function resetMonth() {
  monthFilter.value = '';
  resetMonthBtn.classList.add('hidden');
  loadData();
}

// 5. Kontrol Modal & Tombol Cepat Nominal
function openModal() {
  form.reset();
  document.getElementById('trxId').value = '';
  document.getElementById('tanggal').value = new Date().toISOString().split('T')[0];
  document.getElementById('modalTitle').textContent = 'Catat Transaksi Baru';
  modal.classList.replace('hidden', 'flex');
}

function editTrx(item) {
  document.getElementById('trxId').value = item.id;
  document.getElementById('jenis').value = item.jenis;
  document.getElementById('tanggal').value = item.tanggal;
  document.getElementById('keterangan').value = item.keterangan;
  document.getElementById('kategori').value = item.kategori;
  document.getElementById('nominal').value = item.nominal;
  document.getElementById('modalTitle').textContent = 'Edit Transaksi';
  modal.classList.replace('hidden', 'flex');
}

function closeModal() {
  modal.classList.replace('flex', 'hidden');
}

function addNominal(nilai) {
  const input = document.getElementById('nominal');
  input.value = (Number(input.value) || 0) + nilai;
}

// 6. Ekspor Data ke Excel (.xlsx) Rapi + Border + Auto-Fit Kolom
async function exportExcel() {
  if (latestData.length === 0) {
    showToast('Tidak ada data untuk diekspor!');
    return;
  }

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Laporan Kas');

  // 1. Judul Laporan di Baris 1
  sheet.mergeCells('A1:F1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = 'LAPORAN ARUS KAS - KASKU PRO';
  titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF0F172A' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet.getRow(1).height = 28;

  // 2. Header Tabel di Baris 3
  const headers = ['No', 'Tanggal', 'Keterangan', 'Kategori', 'Jenis', 'Nominal'];
  const headerRow = sheet.getRow(3);
  headerRow.values = headers;
  headerRow.height = 24;

  headerRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0284C7' } }; // Biru Sky-600
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });

  // 3. Isi Data Transaksi Mulai Baris 4
  let totalMasuk = 0;
  let totalKeluar = 0;

  latestData.forEach((d, idx) => {
    const nominal = Number(d.nominal);
    const isMasuk = d.jenis === 'masuk';
    if (isMasuk) totalMasuk += nominal;
    else totalKeluar += nominal;

    const row = sheet.addRow([
      idx + 1,
      d.tanggal,
      d.keterangan,
      d.kategori,
      isMasuk ? 'Pemasukan' : 'Pengeluaran',
      nominal,
    ]);

    row.height = 20;
    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 11, color: { argb: 'FF1E293B' } };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FF94A3B8' } },
        left: { style: 'thin', color: { argb: 'FF94A3B8' } },
        bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
        right: { style: 'thin', color: { argb: 'FF94A3B8' } },
      };

      // Perataan & Format Angka
      if (colNumber === 1 || colNumber === 2 || colNumber === 5) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (colNumber === 6) {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
        cell.numFmt = '"Rp "#,##0';
        cell.font = {
          name: 'Calibri',
          size: 11,
          bold: true,
          color: { argb: isMasuk ? 'FF059669' : 'FFE11D48' }, // Hijau / Merah
        };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      }
    });
  });

  // 4. Ringkasan Total di Bawah Tabel
  const summaryData = [
    ['Total Pemasukan', totalMasuk, 'FF059669'],
    ['Total Pengeluaran', totalKeluar, 'FFE11D48'],
    ['Saldo Bersih', totalMasuk - totalKeluar, 'FF0F172A'],
  ];

  summaryData.forEach(([label, val, colorHex]) => {
    const r = sheet.addRow(['', '', '', '', label, val]);
    r.height = 22;
    const labelCell = r.getCell(5);
    const valCell = r.getCell(6);

    labelCell.font = { name: 'Calibri', size: 11, bold: true };
    labelCell.alignment = { vertical: 'middle', horizontal: 'right' };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };

    valCell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: colorHex } };
    valCell.alignment = { vertical: 'middle', horizontal: 'right' };
    valCell.numFmt = '"Rp "#,##0';
    valCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };

    [labelCell, valCell].forEach((c) => {
      c.border = {
        top: { style: 'thin', color: { argb: 'FF94A3B8' } },
        left: { style: 'thin', color: { argb: 'FF94A3B8' } },
        bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
        right: { style: 'thin', color: { argb: 'FF94A3B8' } },
      };
    });
  });

  // 5. Auto-Fit Lebar Kolom Mengikuti Teks Terpanjang
  sheet.columns.forEach((col, i) => {
    let maxLen = headers[i].length;
    col.eachCell({ includeEmpty: false }, (cell, rowNumber) => {
      if (rowNumber >= 3) {
        const text = cell.value ? cell.value.toString() : '';
        const len = i === 5 ? text.length + 5 : text.length; // Extra ruang untuk format "Rp "
        if (len > maxLen) maxLen = len;
      }
    });
    col.width = maxLen + 4; // Padding kiri-kanan agar lega
  });

  // 6. Generate & Unduh File .xlsx
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_KasKu_${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast('Laporan Excel rapi berhasil diunduh!');
}

// 7. Utilitas Pencarian, Toast & Keamanan
searchInput.addEventListener('input', loadData);

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('translate-y-20', 'opacity-0');
  setTimeout(() => toast.classList.add('translate-y-20', 'opacity-0'), 2800);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Jalankan pertama kali
loadData();
