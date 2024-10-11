const apiJawabanUrl = "https://api.ganeshaoperationexpert.com/buku-sakti/mobile/v2/simpan-jawaban-bundel/lateks";
const apiSoalUrl = "https://api.ganeshaoperationexpert.com/buku-sakti/mobile/v2/soal/bundel/114588/04.21";

const apiKey = "8771a125-eb2c-420c-bc1d-57015056bd24a";

let nomorSoalSiswa = 1; // Mulai dari nomor soal yang diinginkan

// Fungsi untuk mengambil soal
async function ambilSoal() {
    try {
        const response = await fetch(apiSoalUrl, {
            method: 'GET',
            headers: {
                'x-api-key': apiKey,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            console.log("Data yang diterima dari API:", JSON.stringify(data, null, 2)); // Menampilkan data

            // Memastikan bahwa data yang diterima adalah objek dan memiliki array soal
            if (data.meta && data.meta.code === 200 && Array.isArray(data.data)) {
                const soalDanJawaban = [];

                // Loop melalui semua soal dan ambil jawaban yang benar
                for (const item of data.data) {
                    const opsiJawaban = item.opsi.opsi;
                    soalDanJawaban.push({
                        id_soal: item.id_soal,
                        nomor_soal: item.nomor_soal,
                        jawaban: cariJawabanBenar(opsiJawaban)
                    });
                }

                return soalDanJawaban; // Mengembalikan array soal dan jawaban
            } else {
                throw new Error("Data tidak dalam format yang diharapkan");
            }
        } else {
            throw new Error("Gagal mengambil data soal");
        }
    } catch (error) {
        console.error("Error:", error.message);
    }
}

// Fungsi untuk mencari jawaban benar dari opsi
function cariJawabanBenar(opsiJawaban) {
    if (!opsiJawaban || !Array.isArray(opsiJawaban)) {
        console.warn("Opsi tidak ditemukan");
        return ''; // Kembali jika tidak ada opsi
    }

    for (const opsi of opsiJawaban) {
        const key = Object.keys(opsi)[0]; // Mendapatkan kunci (A, B, C, D, E)
        const value = opsi[key]; // Mengambil nilai dari opsi

        if (value.bobot === 100) {
            return key; // Menyimpan jawaban benar
        }
    }
    return ''; // Kembali jika tidak ada jawaban benar
}

// Fungsi untuk mengirim jawaban
async function kirimJawaban(jawaban, nomorSoal, soalId) {
    const data = {
        no_register: "050820011701",
        tahun_ajaran: "2024/2025",
        kode_paket: "LATEKS-00905",
        id_kelompok_ujian: 36,
        id_soal: soalId,
        nomor_soal_siswa: nomorSoal,
        tipe_soal: "PGB",
        jawaban_siswa: jawaban,
        is_ragu: false
    };

    try {
        const response = await fetch(apiJawabanUrl, {
            method: 'POST',
            headers: {
                'x-api-key': apiKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            console.log(`Jawaban soal no ${nomorSoal}: ${jawaban} berhasil disimpan`, await response.json());
        } else {
            throw new Error(`Gagal menyimpan jawaban soal no ${nomorSoal}`);
        }
    } catch (error) {
        console.error("Error:", error.message);
    }
}

// Fungsi utama untuk mengirim semua jawaban
async function kirimSemuaJawaban() {
    const soalDanJawaban = await ambilSoal(); // Ambil soal dan jawaban

    // Periksa apakah soalDanJawaban valid
    if (!soalDanJawaban || !Array.isArray(soalDanJawaban)) {
        console.error("Tidak ada soal yang ditemukan untuk dikirim.");
        return; // Keluar jika tidak ada soal
    }

    for (const soal of soalDanJawaban) {
        await kirimJawaban(soal.jawaban, nomorSoalSiswa, soal.id_soal);
        nomorSoalSiswa++; // Increment nomor soal siswa
    }
}

// Jalankan fungsi untuk mengirim semua jawaban
kirimSemuaJawaban();
