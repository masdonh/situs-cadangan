/* Dipindah dari skrip sebaris public/landing-page.html (3 Des 2026) supaya halaman depan bisa dipagari CSP script-src 'self'.
   JANGAN menaruh skrip sebaris atau atribut onclick dkk di landing-page.html: pagar akan mematikannya diam-diam. */
/**
 * Interaksi beranda posretail.id — pengganti runtime kanvas Claude Design.
 *
 * ATURAN YANG DIPEGANG: seluruh isi TETAP ADA di HTML, JavaScript hanya
 * mengatur mana yang terlihat. Penjelajah AI search (GPTBot, PerplexityBot,
 * ClaudeBot) umumnya tidak menjalankan JavaScript — apa pun yang baru dibuat
 * setelah diklik tidak akan pernah mereka baca.
 *
 * Karena itu bila skrip ini gagal dimuat sekalipun, halaman tetap utuh: semua
 * panel tampil sekaligus. Rusaknya hanya kerapian, bukan isinya.
 */
(function () {
    'use strict';

    var cari = function (pilih, induk) {
        return Array.prototype.slice.call((induk || document).querySelectorAll(pilih));
    };

    var teks = function (el) {
        return (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    };

    /** Menampilkan satu panel dari sekelompok panel. */
    function tampilkan(daftar, aktif) {
        daftar.forEach(function (p) {
            p.style.display = (aktif === null || p.dataset.sc === aktif) ? '' : 'none';
        });
    }

    /**
     * Menandai tombol yang sedang terpilih.
     *
     * `sifat` menentukan atribut yang dipakai, dan ini BUKAN soal selera:
     *
     *   'tab'   -> aria-selected. Hanya sah pada elemen ber-role tab, option,
     *              row, gridcell, atau treeitem.
     *   'tekan' -> aria-pressed. Inilah yang benar untuk tombol biasa yang
     *              menyala-padam, seperti penyaring fitur.
     *
     * Sebelum 8 Sep 2026 SEMUA tombol diberi aria-selected, termasuk penyaring
     * fitur yang tidak ber-role apa pun. PageSpeed Insights menandainya:
     * "Elements must only use supported ARIA attributes". Pembaca layar
     * memperlakukan atribut yang tidak sah seperti tidak ada — jadi tombol
     * yang aktif tidak terbaca sama sekali.
     */
    function tandai(tombol, terpilih, sifat) {
        var atribut = sifat === 'tab' ? 'aria-selected' : 'aria-pressed';

        tombol.forEach(function (b) {
            var ya = b === terpilih;
            b.setAttribute(atribut, ya ? 'true' : 'false');

            // .85, BUKAN .55. Opacity ikut menurunkan kontras, dan di dalam
            // tombol ini ada lencana (LPB/TRF/ADJ) yang rancangannya sudah
            // memakai opacity .7 sendiri. Dua-duanya berlipat: .7 x .55 = .39,
            // dan tulisannya jatuh ke rasio 2,68 — jauh di bawah ambang 4,5.
            //
            // Pada .85 hasil lipatannya .60 dan rasionya 5,43. Pembedanya
            // tetap terbaca karena tebal hurufnya juga berubah.
            b.style.opacity = ya ? '1' : '.85';
            b.style.fontWeight = ya ? '700' : '';
        });
    }

    /**
     * Merangkai tombol dan panel menjadi susunan tab yang sah.
     *
     * `role="tab"` WAJIB berada di dalam wadah ber-`role="tablist"`. Tanpa itu
     * PageSpeed menandai "Certain ARIA roles must be contained by particular
     * parents", dan pembaca layar tidak mengumumkannya sebagai kelompok tab.
     *
     * Dipasang lewat JavaScript, bukan di HTML, karena rancangannya tidak
     * menyediakan penanda apa pun — tombolnya hanya dikenali dari teksnya.
     */
    function rangkaiTab(tombol, panel, peta) {
        var induk = tombol[0].parentElement;

        // Hanya dipasang bila SEMUA tombol memang bersaudara dalam satu wadah.
        // Memaksakan tablist pada wadah yang juga berisi hal lain akan membuat
        // pembaca layar mengumumkan isi yang bukan tab sebagai tab.
        var sekandung = tombol.every(function (b) {
            return b.parentElement === induk;
        });

        if (!sekandung) {
            return false;
        }

        induk.setAttribute('role', 'tablist');

        tombol.forEach(function (b, n) {
            var cocok = peta[n];

            if (!cocok) {
                return;
            }

            var idTombol = 'tab-' + cocok.panel;
            var wadah = panel.filter(function (p) {
                return p.dataset.sc === cocok.panel;
            })[0];

            b.id = idTombol;

            if (wadah) {
                wadah.id = 'panel-' + cocok.panel;
                wadah.setAttribute('role', 'tabpanel');
                wadah.setAttribute('aria-labelledby', idTombol);
                b.setAttribute('aria-controls', wadah.id);
            }
        });

        return true;
    }

    // ══════════════════════════════════════════════════════════════════
    //  1. TAB CONTOH JURNAL AKUNTANSI
    // ══════════════════════════════════════════════════════════════════
    function tabJurnal() {
        var peta = [
            { kunci: 'pos', panel: 'isJual' },
            { kunci: 'lpb', panel: 'isTerima' },
            { kunci: 'trf', panel: 'isTransfer' },
            { kunci: 'adj', panel: 'isOpname' }
        ];

        var panel = cari('[data-sc="isJual"],[data-sc="isTerima"],[data-sc="isTransfer"],[data-sc="isOpname"]');

        if (!panel.length) {
            return;
        }

        // Tombolnya dikenali dari singkatan di dalamnya (POS/LPB/TRF/ADJ) —
        // rancangan tidak menyediakan atribut penanda apa pun.
        var tombol = cari('button').filter(function (b) {
            var t = teks(b);
            return peta.some(function (x) { return t.indexOf(x.kunci) >= 0; });
        });

        if (tombol.length < 2) {
            return;
        }

        // Tiap tombol dipasangkan dengan panelnya lebih dulu, supaya urutan
        // tombol di halaman tidak harus sama dengan urutan daftar di atas.
        var pasangan = [];

        tombol.forEach(function (b) {
            var t = teks(b);
            var cocok = peta.filter(function (x) { return t.indexOf(x.kunci) >= 0; })[0];

            if (cocok) {
                pasangan.push({ tombol: b, panel: cocok.panel });
            }
        });

        if (pasangan.length < 2) {
            return;
        }

        var tombolTab = pasangan.map(function (x) { return x.tombol; });

        // role="tab" HANYA dipasang bila wadah tablist-nya berhasil dirangkai.
        // Role tab yang menggantung tanpa tablist justru lebih buruk daripada
        // tidak diberi role sama sekali — pembaca layar mengumumkan "tab"
        // padahal tidak ada kelompok tab yang bisa dijelajahi.
        var sahSebagaiTab = rangkaiTab(tombolTab, panel, pasangan);
        var sifat = sahSebagaiTab ? 'tab' : 'tekan';

        pasangan.forEach(function (x) {
            x.tombol.style.cursor = 'pointer';

            if (sahSebagaiTab) {
                x.tombol.setAttribute('role', 'tab');
            }

            x.tombol.addEventListener('click', function () {
                tampilkan(panel, x.panel);
                tandai(tombolTab, x.tombol, sifat);
            });
        });

        tampilkan(panel, 'isJual');
        tandai(tombolTab, tombolTab[0], sifat);
    }

    // ══════════════════════════════════════════════════════════════════
    //  2. PENYARING DAFTAR FITUR
    // ══════════════════════════════════════════════════════════════════
    function penyaringFitur() {
        var panel = cari('[data-sc="showOps"],[data-sc="showBack"],[data-sc="showMob"],[data-sc="showAi"]');

        if (!panel.length) {
            return;
        }

        var peta = [
            { kata: 'semua',       panel: null },
            { kata: 'operasional', panel: 'showOps' },
            { kata: 'back',        panel: 'showBack' },
            { kata: 'mobile',      panel: 'showMob' },
            { kata: 'ai',          panel: 'showAi' }
        ];

        var tombol = cari('button').filter(function (b) {
            var t = teks(b);
            return peta.some(function (x) { return t === x.kata || t.indexOf(x.kata) === 0; });
        });

        if (tombol.length < 3) {
            return;
        }

        tombol.forEach(function (b) {
            var t = teks(b);
            var cocok = peta.filter(function (x) {
                return t === x.kata || t.indexOf(x.kata) === 0;
            })[0];

            if (!cocok) {
                return;
            }

            b.style.cursor = 'pointer';

            b.addEventListener('click', function () {
                tampilkan(panel, cocok.panel);
                tandai(tombol, b);
            });
        });

        // Bawaannya "Semua" — pembaca melihat seluruh fitur lebih dulu,
        // baru menyaring bila ingin.
        tampilkan(panel, null);
        tandai(tombol, tombol[0]);
    }

    // ══════════════════════════════════════════════════════════════════
    //  3. KORSEL TUR PRODUK
    // ══════════════════════════════════════════════════════════════════
    function korsel() {
        // Jalur geser dikenali dari gayanya: lebar 600% dan bertransisi.
        var jalur = cari('div').filter(function (d) {
            var s = d.getAttribute('style') || '';
            return s.indexOf('600%') >= 0 && s.indexOf('transform') >= 0;
        })[0];

        if (!jalur) {
            return;
        }

        var jml = jalur.children.length || 6;
        var kini = 0;

        function ke(i) {
            kini = (i + jml) % jml;
            jalur.style.transform = 'translateX(-' + (kini * (100 / jml)) + '%)';
            titik.forEach(function (t, n) {
                t.style.opacity = n === kini ? '1' : '.35';
            });
        }

        // HANYA titik bernomor. Panah kiri/kanan juga ber-aria-label
        // "Slide sebelumnya"/"Slide berikutnya", sehingga pemilih
        // [aria-label^="Slide"] ikut menangkapnya sebagai titik — satu klik
        // panah lalu memicu DUA penangan sekaligus dan korselnya melompat dua
        // slide lalu macet. Ketahuan hanya karena diklik saat QC.
        var titik = cari('button[aria-label]').filter(function (b) {
            return /^Slide \d+$/.test(b.getAttribute('aria-label') || '');
        });

        titik.forEach(function (t, n) {
            t.style.cursor = 'pointer';
            t.addEventListener('click', function () { ke(n); });
        });

        // Panah kiri/kanan dikenali dari lambangnya.
        cari('button').forEach(function (b) {
            var t = teks(b);

            if (t === '←' || t === '<') {
                b.style.cursor = 'pointer';
                b.addEventListener('click', function () { ke(kini - 1); });
            }

            if (t === '→' || t === '>') {
                b.style.cursor = 'pointer';
                b.addEventListener('click', function () { ke(kini + 1); });
            }
        });

        ke(0);
    }

    // ══════════════════════════════════════════════════════════════════
    //  4. TOMBOL BAHASA
    // ══════════════════════════════════════════════════════════════════
    function tombolBahasa() {
        // Halaman Inggris BELUM ADA. Tombol yang tidak menuju ke mana-mana
        // lebih baik dinonaktifkan daripada membuat pengunjung menekan dan
        // tidak terjadi apa-apa — itu terbaca sebagai situs rusak.
        cari('button').forEach(function (b) {
            if (teks(b) === 'en') {
                b.setAttribute('disabled', 'disabled');
                b.setAttribute('title', 'Versi bahasa Inggris sedang disiapkan');
                b.style.opacity = '.4';
                b.style.cursor = 'not-allowed';
            }

            if (teks(b) === 'id') {
                b.setAttribute('aria-current', 'true');
            }
        });
    }

    // ══════════════════════════════════════════════════════════════════
    //  5. FORMULIR DEMO
    // ══════════════════════════════════════════════════════════════════
    function formulirDemo() {
        // Stempel waktu buka halaman. Server menolak kiriman yang selesai dalam
        // bawah tiga detik — itu kecepatan robot, bukan orang mengetik.
        //
        // Kalau JavaScript mati, kolom ini tetap kosong dan server MELEWATI
        // pemeriksaannya. Pengunjung sungguhan tanpa JavaScript tidak boleh
        // ikut tertolak hanya karena penjagaan yang tidak sempat dipasang.
        cari('input[name="dibuka"]').forEach(function (i) {
            i.value = String(Date.now());
        });

        cari('form').forEach(function (f) {
            f.addEventListener('submit', function (e) {
                // Belum ada tujuan pengiriman. Menahannya lebih jujur daripada
                // membiarkan halaman berpindah dan isian pengunjung hilang.
                if (!f.getAttribute('action')) {
                    e.preventDefault();

                    var wa = 'https://wa.me/6281210645900?text='
                           + encodeURIComponent('Halo PRS, saya ingin menjadwalkan demo.');

                    window.open(wa, '_blank', 'noopener');
                }
            });
        });
    }

    function mulai() {
        try { tabJurnal(); }      catch (e) {}
        try { penyaringFitur(); } catch (e) {}
        try { korsel(); }         catch (e) {}
        try { tombolBahasa(); }   catch (e) {}
        try { formulirDemo(); }   catch (e) {}
    }

    // Tiap bagian dibungkus try sendiri: satu yang gagal tidak boleh
    // mematikan yang lain.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mulai);
    } else {
        mulai();
    }
})();
