<?php
header('Content-Type: application/json');
require_once 'koneksi.php';

$action = $_GET['action'] ?? '';

if ($action === 'read') {
    $keyword = mysqli_real_escape_string($conn, $_GET['keyword'] ?? '');
    $jenis   = $_GET['jenis'] ?? 'semua';
    $bulan   = mysqli_real_escape_string($conn, $_GET['bulan'] ?? '');

    $where = "(keterangan LIKE '%$keyword%' OR kategori LIKE '%$keyword%')";
    if ($jenis === 'masuk' || $jenis === 'keluar') {
        $where .= " AND jenis = '$jenis'";
    }
    if ($bulan !== '') {
        $where .= " AND DATE_FORMAT(tanggal, '%Y-%m') = '$bulan'";
    }

    $result = mysqli_query($conn, "SELECT * FROM transaksi WHERE $where ORDER BY tanggal DESC, id DESC");
    $list = [];
    $masuk = 0;
    $keluar = 0;

    while ($row = mysqli_fetch_assoc($result)) {
        $list[] = $row;
        if ($row['jenis'] === 'masuk') $masuk += (int)$row['nominal'];
        else $keluar += (int)$row['nominal'];
    }

    echo json_encode([
        "status" => "success",
        "data" => $list,
        "stats" => [
            "masuk" => $masuk,
            "keluar" => $keluar,
            "saldo" => $masuk - $keluar,
            "jumlah_transaksi" => count($list)
        ]
    ]);
    exit;
}

if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $id         = $_POST['id'] ?? '';
    $keterangan = mysqli_real_escape_string($conn, trim($_POST['keterangan']));
    $jenis      = $_POST['jenis'] === 'keluar' ? 'keluar' : 'masuk';
    $kategori   = mysqli_real_escape_string($conn, trim($_POST['kategori']));
    $nominal    = (int)$_POST['nominal'];
    $tanggal    = mysqli_real_escape_string($conn, $_POST['tanggal']);

    if ($id === '') {
        $sql = "INSERT INTO transaksi (keterangan, jenis, kategori, nominal, tanggal) VALUES ('$keterangan', '$jenis', '$kategori', $nominal, '$tanggal')";
        $msg = "Transaksi baru berhasil dicatat!";
    } else {
        $id = (int)$id;
        $sql = "UPDATE transaksi SET keterangan='$keterangan', jenis='$jenis', kategori='$kategori', nominal=$nominal, tanggal='$tanggal' WHERE id=$id";
        $msg = "Perubahan transaksi disimpan!";
    }

    mysqli_query($conn, $sql);
    echo json_encode(["status" => "success", "message" => $msg]);
    exit;
}

if ($action === 'delete' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM transaksi WHERE id=$id");
    echo json_encode(["status" => "success", "message" => "Transaksi telah dihapus."]);
    exit;
}
