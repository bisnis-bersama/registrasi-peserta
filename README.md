EVENT MANAGER — EVENHUB INDONESIA

File baru:
- kelola-acara.html: halaman admin untuk membuat, mengedit, mengaktifkan, memulihkan, dan mengarsipkan acara.

Alur:
1. Login sebagai Admin/Owner.
2. Buka kelola-acara.html dari Dashboard Admin.
3. Buat acara baru, lalu klik JADIKAN AKTIF.
4. Pengaturan acara aktif disalin ke pengaturan/acara agar halaman publik yang saat ini membaca dokumen tersebut menampilkan konfigurasi acara terpilih.
5. Pengaturan dari halaman pengaturan.html juga disalin kembali ke dokumen acara aktif.

Firestore:
- app_config/activeEvent menyimpan ID acara aktif.
- events/{eventId} menyimpan identitas, status, dan snapshot pengaturan acara.
- firestore.rules diperbarui untuk mengizinkan akses registry acara bagi Admin/Owner dan pembacaan identitas acara.

PENTING — BATASAN VERSI INI:
- Registry acara, pemilihan acara aktif, arsip, dan pergantian konfigurasi acara sudah ditambahkan.
- Koleksi peserta, uniqueWa, uniqueEmail, dan sebagian data keuangan lama masih menggunakan struktur global/legacy. Data peserta dan transaksi BELUM dipisahkan otomatis per eventId.
- Jangan menganggap arsip sebagai backup database. Jangan menghapus koleksi lama.
- Setelah mengganti firestore.rules di Firebase Console, lakukan pengujian login, buat acara uji, aktifkan, dan cek halaman publik.
- Migrasi/pemisahan data peserta dan transaksi per acara adalah tahap lanjutan yang wajib diselesaikan sebelum memakai beberapa acara secara bersamaan.


HALAMAN UTAMA DINAMIS (PEMBARUAN)
- index.html membaca pengaturan/acara secara realtime melalui Firestore onSnapshot.
- Judul browser, label header, headline, subjudul, nama penyelenggara, deskripsi, lokasi, jadwal, harga, benefit, status pendaftaran, dan tombol WhatsApp mengikuti pengaturan acara aktif.
- Pengaturan Acara menyediakan identitas tampilan: logo URL, headline, subjudul, warna aksen, link grup WhatsApp, serta link gambar publikasi (satu URL per baris).
- Slider publikasi hanya menampilkan gambar yang disimpan pada slideUrls acara aktif; jika kosong, area slider disembunyikan agar poster acara lama tidak tampil.
- Buat acara baru akan memulai identitas visual, kontak, benefit, logo, dan gambar publikasi dalam keadaan kosong. Tarif tiket dan konfigurasi lain yang dapat menjadi template tetap disalin dari pengaturan saat ini.
- Perubahan pada pengaturan/acara akan muncul otomatis di halaman utama yang sedang dibuka.
- Catatan: halaman registrasi, peserta, pembayaran, dan laporan belum seluruhnya diisolasi per eventId. Jangan menjalankan beberapa acara bersamaan sampai migrasi data per acara selesai.
