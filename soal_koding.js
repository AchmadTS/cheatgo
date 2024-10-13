const apiJawabanUrl = "https://api.ganeshaoperationexpert.com/buku-sakti/mobile/v2/simpan-jawaban-bundel/soal-koding";
const apiSoalUrl = "https://api.ganeshaoperationexpert.com/buku-sakti/mobile/v2/soal/bundel/119437";
const apiKey = "8771a125-eb2c-420c-bc1d-57015056bd24a";

let nomorSoalSiswa = 1; // Mulai dari nomor soal yang diinginkan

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
            // console.log("Data yang diterima dari API:", JSON.stringify(data, null, 2));

            if (data.meta && data.meta.code === 200 && Array.isArray(data.data)) {
                const soalDanJawaban = [];

                for (const item of data.data) {
                    const opsiJawaban = item.opsi.opsi;
                    if (item.tipe_soal === "PBM" || item.tipe_soal === "ESSAY" || item.tipe_soal === "PBT") {
                        console.log(`Melewati soal no ${item.nomor_soal} dengan tipe ${item.tipe_soal}`);
                        continue;
                    }
                    soalDanJawaban.push({
                        id_soal: item.id_soal,
                        nomor_soal: item.nomor_soal,
                        jawaban: cariJawabanBenar(opsiJawaban)
                    });
                }

                return soalDanJawaban;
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

function cariJawabanBenar(opsiJawaban) {
    if (!opsiJawaban || !Array.isArray(opsiJawaban)) {
        console.warn("Opsi tidak ditemukan");
        return '';
    }

    for (const opsi of opsiJawaban) {
        const key = Object.keys(opsi)[0];
        const value = opsi[key];

        if (value.bobot === 100) {
            return key;
        }
    }
    return '';
}

async function kirimJawaban(jawaban, nomorSoal, soalId) {
    const data = {
        no_register: "249985836960",
        tahun_ajaran: "2024/2025",
        kode_paket: "PASKOD-01588",
        id_kelompok_ujian: 32,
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

async function kirimSemuaJawaban() {
    const soalDanJawaban = await ambilSoal();

    if (!soalDanJawaban || !Array.isArray(soalDanJawaban)) {
        console.error("Tidak ada soal yang ditemukan untuk dikirim.");
        return;
    }

    for (const soal of soalDanJawaban) {
        if (soal.jawaban) {
            console.log(`Mengirim jawaban untuk soal no ${soal.nomor_soal} dengan nomor soal siswa ${nomorSoalSiswa}`);
            await kirimJawaban(soal.jawaban, nomorSoalSiswa, soal.id_soal);
            nomorSoalSiswa++;
        }
    }
}

kirimSemuaJawaban();