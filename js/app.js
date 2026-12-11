// Array untuk menampung data ulasan pembaca
let daftarUlasan = [
    {
        id: 101,
        nama: "Devi Triani",
        email: "devi.triani@student.unpam.ac.id",
        telepon: "081234567890",
        judulBuku: "Atomic Habits",
        kategori: "Pengembangan Diri",
        rating: 5,
        ulasan: "Sangat mudah dipahami dan langkah-langkah membangun kebiasaan kecilnya langsung bisa diterapkan sehari-hari."
    },
    {
        id: 102,
        nama: "Raka Pratama",
        email: "raka.pratama@email.com",
        telepon: "085711223344",
        judulBuku: "Clean Code",
        kategori: "Teknologi",
        rating: 5,
        ulasan: "Buku wajib bagi mahasiswa Sistem Informasi dan programmer agar penamaan variabel serta fungsi lebih rapi."
    }
];

let katalogBukuData = [];

function muatDariLocalStorage() {
    const tersimpan = localStorage.getItem("pustakakita_ulasan_v2");
    if (tersimpan) {
        daftarUlasan = JSON.parse(tersimpan);
    }
}

function simpanKeLocalStorage() {
    localStorage.setItem("pustakakita_ulasan_v2", JSON.stringify(daftarUlasan));
}

function perbaruiStatistik() {
    document.getElementById("total-ulasan").textContent = daftarUlasan.length;
    document.getElementById("stat-ulasan-hero").textContent = daftarUlasan.length;
}

function renderTabelUlasan(kataKunci = "") {
    const tbody = document.getElementById("tbody-ulasan");
    const pesanKosong = document.getElementById("pesan-kosong");

    tbody.innerHTML = "";
    let nomor = 1;
    const keyword = kataKunci.trim().toLowerCase();

    for (let i = 0; i < daftarUlasan.length; i++) {
        const item = daftarUlasan[i];

        if (
            keyword !== "" &&
            !item.judulBuku.toLowerCase().includes(keyword) &&
            !item.nama.toLowerCase().includes(keyword)
        ) {
            continue;
        }

        const bintang = "★".repeat(item.rating) + "☆".repeat(5 - item.rating);
        const baris = document.createElement("tr");
        baris.innerHTML = `
            <td>${nomor++}</td>
            <td><strong>${item.judulBuku}</strong></td>
            <td><span class="cat-badge">${item.kategori}</span></td>
            <td>
                <strong>${item.nama}</strong><br>
                <small>${item.email}</small><br>
                <small>${item.telepon}</small>
            </td>
            <td>${bintang} (${item.rating}/5)</td>
            <td>${item.ulasan}</td>
            <td>
                <button type="button" class="btn btn-danger-sm btn-hapus-ulasan" data-id="${item.id}">
                    Hapus
                </button>
            </td>
        `;
        tbody.appendChild(baris);
    }

    perbaruiStatistik();
    pesanKosong.style.display = nomor === 1 ? "block" : "none";
}

function validasiFormulir(data) {
    let valid = true;

    document.querySelectorAll(".error-text").forEach(el => el.textContent = "");
    document.querySelectorAll("input, select, textarea").forEach(el => el.classList.remove("invalid"));

    if (data.nama.length < 3) {
        document.getElementById("err-nama").textContent = "Nama minimal terdiri dari 3 karakter.";
        document.getElementById("namaPembaca").classList.add("invalid");
        valid = false;
    }

    const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!polaEmail.test(data.email)) {
        document.getElementById("err-email").textContent = "Format email tidak valid (contoh: nama@domain.com).";
        document.getElementById("emailPembaca").classList.add("invalid");
        valid = false;
    }

    const polaTelepon = /^08[0-9]{8,11}$/;
    if (!polaTelepon.test(data.telepon)) {
        document.getElementById("err-telepon").textContent = "Nomor telepon harus diawali 08 dan berisi 10-13 digit angka.";
        document.getElementById("teleponPembaca").classList.add("invalid");
        valid = false;
    }

    if (data.judulBuku === "") {
        document.getElementById("err-judul").textContent = "Judul buku wajib diisi.";
        document.getElementById("judulBuku").classList.add("invalid");
        valid = false;
    }

    if (data.kategori === "") {
        document.getElementById("err-kategori").textContent = "Silakan pilih kategori buku.";
        document.getElementById("kategoriBuku").classList.add("invalid");
        valid = false;
    }

    if (isNaN(data.rating) || data.rating < 1 || data.rating > 5) {
        document.getElementById("err-rating").textContent = "Silakan pilih rating antara 1 sampai 5.";
        document.getElementById("ratingBuku").classList.add("invalid");
        valid = false;
    }

    if (data.ulasan.length < 15) {
        document.getElementById("err-ulasan").textContent = "Isi ulasan minimal 15 karakter.";
        document.getElementById("isiUlasan").classList.add("invalid");
        valid = false;
    }

    return valid;
}

document.addEventListener("DOMContentLoaded", function () {
    muatDariLocalStorage();
    renderTabelUlasan();

    const form = document.getElementById("ulasanForm");
    const textareaUlasan = document.getElementById("isiUlasan");
    const hitungKarakter = document.getElementById("hitung-karakter");
    const inputCari = document.getElementById("cari-ulasan");

    textareaUlasan.addEventListener("input", function () {
        hitungKarakter.textContent = `${this.value.length} karakter`;
    });

    inputCari.addEventListener("input", function () {
        renderTabelUlasan(this.value);
    });

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const dataBaru = {
            id: Date.now(),
            nama: document.getElementById("namaPembaca").value.trim(),
            email: document.getElementById("emailPembaca").value.trim(),
            telepon: document.getElementById("teleponPembaca").value.trim(),
            judulBuku: document.getElementById("judulBuku").value.trim(),
            kategori: document.getElementById("kategoriBuku").value,
            rating: parseInt(document.getElementById("ratingBuku").value, 10),
            ulasan: document.getElementById("isiUlasan").value.trim()
        };

        if (!validasiFormulir(dataBaru)) {
            $("#form-notifikasi")
                .removeClass("status-success")
                .addClass("status-error")
                .text("Gagal menyimpan ulasan. Periksa kembali kolom yang berwarna merah.")
                .fadeIn();
            return;
        }

        daftarUlasan.unshift(dataBaru);
        simpanKeLocalStorage();
        renderTabelUlasan($("#cari-ulasan").val());

        form.reset();
        hitungKarakter.textContent = "0 karakter";

        $("#form-notifikasi")
            .removeClass("status-error")
            .addClass("status-success")
            .text("Berhasil! Ulasan baru telah ditambahkan ke daftar.")
            .fadeIn()
            .delay(3500)
            .fadeOut();
    });
});

$(document).ready(function () {
    $("#btn-toggle-panduan").click(function () {
        $("#box-panduan").slideToggle(280);
    });

    function tampilkanKatalog(kategoriDipilih) {
        const $grid = $("#grid-katalog");
        $grid.empty();

        let tampil = 0;
        for (let i = 0; i < katalogBukuData.length; i++) {
            const buku = katalogBukuData[i];
            if (kategoriDipilih !== "Semua" && buku.kategori !== kategoriDipilih) {
                continue;
            }

            const $kartu = $(`
                <article class="book-card">
                    <div class="book-cover-wrap">
                        <img src="${buku.cover}" alt="Sampul buku ${buku.judul}">
                        <span class="rating-pill">★ ${buku.rating}</span>
                    </div>
                    <div class="book-body">
                        <div>
                            <span class="cat-badge">${buku.kategori}</span>
                            <h3>${buku.judul}</h3>
                            <p class="book-author">${buku.penulis} • ${buku.tahun}</p>
                            <div class="book-synopsis">${buku.sinopsis}</div>
                        </div>
                        <div class="book-actions">
                            <button type="button" class="btn btn-outline-sm btn-detail-buku">Sinopsis</button>
                            <button type="button" class="btn btn-primary-sm btn-pilih-ulas"
                                data-judul="${buku.judul}" data-kategori="${buku.kategori}">
                                Ulas Buku
                            </button>
                        </div>
                    </div>
                </article>
            `);

            $grid.append($kartu);
            tampil++;
        }

        if (tampil === 0) {
            $grid.html("<p>Tidak ada buku pada kategori ini.</p>");
        }
    }

    function ambilDataKatalogAJAX() {
        $("#ajax-status")
            .removeClass("status-error status-success")
            .text("Memuat data katalog buku dari data/books.json...")
            .show();

        $.ajax({
            url: "data/books.json",
            method: "GET",
            dataType: "json",
            success: function (response) {
                katalogBukuData = response;
                $("#stat-katalog").text(response.length);
                tampilkanKatalog($("#filter-kategori").val());

                $("#ajax-status")
                    .removeClass("status-error")
                    .addClass("status-success")
                    .text(`Berhasil memuat ${response.length} data buku beserta sampul dari JSON tanpa reload halaman.`)
                    .fadeIn();
            },
            error: function () {
                $("#ajax-status")
                    .removeClass("status-success")
                    .addClass("status-error")
                    .text("Gagal memuat data JSON. Jalankan proyek melalui Live Server atau hosting web.")
                    .fadeIn();
            }
        });
    }

    ambilDataKatalogAJAX();
    $("#btn-muat-katalog").click(function () {
        ambilDataKatalogAJAX();
    });

    $("#filter-kategori").change(function () {
        tampilkanKatalog($(this).val());
    });

    $("#grid-katalog").on("click", ".btn-detail-buku", function () {
        $(this).closest(".book-card").find(".book-synopsis").slideToggle(200);
    });

    $("#grid-katalog").on("click", ".btn-pilih-ulas", function () {
        const judul = $(this).data("judul");
        const kategori = $(this).data("kategori");

        $("#judulBuku").val(judul);
        $("#kategoriBuku").val(kategori);

        $("html, body").animate({
            scrollTop: $("#form-ulasan").offset().top - 75
        }, 400);
        $("#namaPembaca").focus();
    });

    $("#tbody-ulasan").on("click", ".btn-hapus-ulasan", function () {
        const idTarget = Number($(this).data("id"));
        const $baris = $(this).closest("tr");

        if (confirm("Hapus ulasan ini dari daftar?")) {
            for (let i = 0; i < daftarUlasan.length; i++) {
                if (daftarUlasan[i].id === idTarget) {
                    daftarUlasan.splice(i, 1);
                    break;
                }
            }
            simpanKeLocalStorage();

            $baris.fadeOut(240, function () {
                $(this).remove();
                renderTabelUlasan($("#cari-ulasan").val());
            });
        }
    });
});
