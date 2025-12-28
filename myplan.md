Tolong buatkan saya sebuah aplikasi lengkap berbasis HTML + CSS + JavaScript (tanpa backend, tanpa database) untuk menghasilkan jadwal pelajaran SMK secara otomatis menggunakan algoritma genetika (Genetic Algorithm / GA).



Aplikasi harus memiliki fitur berikut:



🧱 1. Struktur Aplikasi (Frontend-Only)



Aplikasi harus berupa:



index.html



styles.css



app.js



ga.js (khusus Genetic Algorithm)



storage.js (untuk auto-save JSON)



ui.js (rendering tabel jadwal)



Semua berjalan murni di browser, tanpa server.



📦 2. Data Input



Gunakan form untuk memasukkan:



A. Daftar Kelas



Bisa tambah/hapus kelas



Contoh: “X IPA1”, “X IPA2”, “XI GPT”



B. Daftar Guru



Nama guru



Guru bisa mengajar lebih dari 1 mapel



Guru bisa mengajar di lebih dari 1 kelas/level



Preferensi guru:



Tidak mengajar pagi



Tidak mengajar jam terakhir



Tidak mengajar hari tertentu (Senin/Jumat/dll)



Maksimum jam berturut-turut



Kebutuhan jeda (break)



C. Daftar Mapel



Untuk setiap mapel:



Nama mapel



Guru pengampu (bisa lebih dari 1 opsi)



Total JP (Jam Pelajaran per minggu)



Allowed Classes → mapel ini hanya muncul pada kelas tertentu

(IMPORTANT: ini pembaharuan yang wajib dimasukkan)



Opsi: “Mapel wajib di hari tertentu”

Contoh: PJOK wajib di Rabu



Opsi: “Wajib jam tertentu”

Misal Keagamaan di jam 1 pada hari Jumat



Opsi: “Butuh ruangan khusus / lab / bengkel”



Opsi mode praktikum:



Jam panjang 4–6 JP



Tidak boleh dipecah



Hanya boleh di hari tertentu



D. Aturan JP split (Jam Pelajaran)



Generator harus otomatis membagi JP besar menjadi blok jam berurutan:



3 JP = 3



4 JP = 2 + 2



5 JP = 3 + 2



6 JP = 3 + 3 atau 2 + 2 + 2



7 JP = 3 + 2 + 2



8 JP = 4 + 4 (atau 3+3+2, sistem memilih terbaik)



Harus berturut-turut, tidak boleh terpisah



🕒 3. Struktur Hari \& Jam



Aplikasi harus memiliki konfigurasi hari dan jam:



Hari: Senin – Jumat untuk 5 hari dan senin - sabtu untuk 6 hari belajar



Jam per hari bisa diatur: 6–10 jam



Slot istirahat bisa didefinisikan:



Istirahat 1



Istirahat 2



Dzuhur



Jumat (pulang cepat)



Aturan khusus:



Senin: Upacara



Jam 1 otomatis blok/blank



Jumat: Pulang cepat



Jam setelah slot tertentu otomatis tidak boleh dipakai



Mapel Keagamaan lebih ideal diletakkan di hari Jumat



🧪 4. Genetic Algorithm (GA)



Aplikasi harus memakai GA untuk menghasilkan jadwal optimal.



A. Representasi Chromosome



Seluruh jadwal (kelas × hari × slot)



B. Populasi



Bisa diatur user (20–200 individu)



C. Fitness Function



Harus mempertimbangkan:



Tidak ada guru bentrok

Guru tidak boleh mengajar 2 kelas pada slot yang sama.



Tidak ada kelas bentrok

1 kelas hanya boleh memiliki 1 mapel di satu slot.



Ketaatan pada hari wajib

Jika mapel ditandai “harus hari Rabu”, fitness wajib mendukung hal ini.



Ketaatan pada jam wajib

Contoh: Mapel Keagamaan jam 1 Jumat.



Mode praktikum

Harus ditempatkan 4–6 jam berturut-turut pada hari yang diizinkan.



Aturan JP split

Mapel 4–6 jam harus tersusun rapi berurutan.



Preferensi guru

Fitness harus memberi penalti pada:



jam pagi



jam terakhir



hari tertentu



lebih dari X jam berturut-turut



tanpa istirahat



Anti-lobang (hole penalty)

Jika kelas memiliki jam kosong di tengah hari → penalti.



Anti mapel berat bertumpuk

Jika Matematika + Fisika + Kimia berurutan → penalti.



Distribusi jam proporsional

Sistem memberi penalti jika:



Semua jam mapel menumpuk pada 1 atau 2 hari saja.



Kesamaan paralel (opsional)

Kelas paralel seperti “XI GPT A” dan “XI GPT B” bisa diratakan polanya.



Anti double-ruangan

Ruangan lab tidak boleh dipakai 2 kelas sekaligus.



Penalti Ruangan Jauh (opsional untuk SMK)

Jika mapel teori → lab → teori pada jam berurutan → penalti.



🧬 5. GA Operator

Roulette Wheel selection

Crossover



1-point crossover antar kelas



Optional: 2-point crossover antar hari



Mutation



Swap mapel antar slot



Random re-generate slot



Mutasi terarah jika fitness stuck



Elitism



Minimal 1–2 individu terbaik dipertahankan



📁 6. Data Management



Aplikasi harus mendukung:



A. Auto-save



Semua data \& jadwal disimpan otomatis ke LocalStorage



Tidak perlu database



B. Export JSON



Menyimpan data sekolah: guru, kelas, mapel, jadwal



Menyimpan konfigurasi GA



Menyimpan preferensi pengguna



Menyimpan versi jadwal



C. Import JSON



Restore penuh



D. Import CSV



CSV guru



CSV mapel



CSV kelas



CSV jadwal (opsional)



E. Export CSV



Jadwal per guru



Jadwal per kelas



Jadwal per ruangan



🖼️ 7. UI/UX Requirements



Aplikasi harus memiliki fitur UI berikut:



A. Editor Jadwal Manual



Klik cell untuk mengubah mapel



Auto-check bentrok real-time



Cell bisa di-lock (tidak bisa diganti oleh GA)



Undo/Redo minimal 20 langkah



B. Tabel Jadwal per Kelas



Tampilan rapi seperti rapor jadwal sekolah



C. Tabel Jadwal per Guru

D. Statistik Jadwal



Total jam guru



Total jam kelas



Deteksi masalah otomatis



E. Mode Simulasi



GA melakukan 10–100 simulasi



User bisa memilih jadwal terbaik



F. Dark Mode

🧰 8. Ekstra Fitur Penting (Tambahkan!)



Snapshot/versioning jadwal (v1, v2, final)



Export jadwal sebagai gambar PNG



Export PDF (per guru dan per kelas)



Mode debug GA:



Mapel tersulit ditempatkan



Guru dengan bentrok tertinggi



Ruangan paling padat



🏛️ 9. Output Akhir



Tolong hasilkan:



A. Semua file lengkap:



index.html



styles.css



app.js



ga.js



storage.js



ui.js



(opsional: schedule-utils.js)



B. Semua kode harus:



Modular



Clean



Mudah dikembangkan



Komentar lengkap



Memakai ES Modules (type="module")



C. Sertakan contoh data default



Agar langsung bisa diuji.



✔️ 10. Tujuan Akhir



Saya ingin sebuah aplikasi:



Bisa digunakan sekolah SMK langsung tanpa server



Bisa dibuat PWA untuk dipakai offline



Tidak perlu login



Bisa menghasilkan jadwal otomatis tanpa bentrok



Bisa diperbaiki manual



Bisa disimpan/restore dengan JSON



Bisa mengimport CSV data guru/mapel/kelas



Menggunakan Genetic Algorithm dengan fitness cerdas



🎯 TOLONG BUATKAN KESELURUHAN KODE DAN FILE-FILE TERSEBUT.



Jika terlalu panjang, pecah menjadi beberapa bagian, tetapi file harus lengkap sampai berfungsi.

