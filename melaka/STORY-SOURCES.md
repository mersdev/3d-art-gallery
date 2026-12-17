# Melaka: Dari Muara ke Warisan
Cerita interaktif dalam lapan babak untuk pelajar. Susun atur, pakaian dan rupa bangunan ialah tafsiran seni, bukan rekonstruksi. Alya dan watak latar ialah rekaan.

## Rujukan sejarah
- [Majlis Bandaraya Melaka Bersejarah: Info Bandaraya Melaka](https://www.mbmb.gov.my/ms/pelancongan/info-bandaraya-melaka)
- [Buku Teks Sejarah Tingkatan 2, Bab 5 dan 6, hos Jabatan Muzium Malaysia](https://ipim.jmm.gov.my/sites/default/files/file1p1m/Buku%20Teks%20Sejarah%20Tingkatan%202.pdf)
- [Laman rasmi Kesultanan Johor: Sejarah Kesultanan Johor](https://kemahkotaan.johor.gov.my/pengenalan/sejarah-kesultanan-johor/)
- [UNESCO: Melaka and George Town](https://whc.unesco.org/en/list/1223)
- [Library of Congress: Sulalatus Salatin](https://www.loc.gov/item/2021668040/)

## Papercraft
The [Papercraft kit](https://github.com/xikhar/papercraft), at upstream commit `0419b9c` (MIT; see PAPERCRAFT-LICENSE.txt), informed the paper materials and staging. The current story draws and animates layered paper scenery directly in Canvas. It does not use the walkable world or its movement code. The upstream [script pack](https://github.com/xikhar/papercraft/tree/main/skills/papercraft/scripts) is build tooling and does not run in the browser.

We ran `paper_textures.py` to generate the 256 px cardstock material used in the story (preset `cardstock`, seed `720`, base color `#c6ae7d`, albedo output; seam ratio 1.02 in the tool's tiling check). The character standees and the separate illustrated reader use original ImageGen art. The current scenes use original drawn paper shapes, not the reader's illustrations as backgrounds. We used `measure.py` on the reader's estuary artwork for a visual check, not as a measure of historical accuracy.

## Panduan adegan dan kurikulum

[Perincian DSKP dan Buku Teks Sejarah Tingkatan 2, hlm. 3](https://ipim.jmm.gov.my/sites/default/files/dockokurikulum/T2_DSKP%20VS%20BUKU%20TEKS_ZAR.pdf#page=3) memadankan Standard Kandungan 6.1 dengan Bab 5. Ini penceritaan ringkas tentang tema utama, bukan salinan atau pengganti setiap halaman buku teks.

| Adegan | Rujukan dan skop |
| --- | --- |
| 1. Si kecil di tebing | [Perbadanan Muzium Melaka, Pembukaan Melaka](https://icaption.perzim.gov.my/gm-pembukaan-melaka/). Menurut legenda, pelanduk putih menendang anjing buruan ke sungai. Pokok tempat Parameswara bersandar memberi ilham kepada nama negeri. Legenda ini berbeza daripada penjelasan geografi dalam 5.1. |
| 2. Layar pertama | [5.1, hlm. 72–73](https://ipim.jmm.gov.my/sites/default/files/file1p1m/Buku%20Teks%20Sejarah%20Tingkatan%202.pdf#page=81), SP 6.1.1. Parameswara dan kelebihan muara Sungai Bertam: kedudukan di laluan dagang, bukit, bakau dan perlindungan daripada monsun. |
| 3–5. Dacing, naskhah dan warkah | [5.2, hlm. 74–89](https://ipim.jmm.gov.my/sites/default/files/file1p1m/Buku%20Teks%20Sejarah%20Tingkatan%202.pdf#page=83), SP 6.1.2. Kepemimpinan, pembesar dan undang-undang; empayar, Islam, perdagangan, pengurusan pelabuhan dan hubungan luar. Perutusan Ryukyu dirujuk pada hlm. 89. |
| 6. Kota bertukar tangan | [5.3, bermula hlm. 90](https://ipim.jmm.gov.my/sites/default/files/file1p1m/Buku%20Teks%20Sejarah%20Tingkatan%202.pdf#page=99), SP 6.1.3. Perpecahan dalaman, persaingan perdagangan rempah, penawanan kota oleh Portugis, pengunduran dan usaha Sultan Mahmud Shah. Menyelamatkan naskhah ialah rekaan simbolik, bukan peristiwa yang didokumentasikan. |
| 7. Sungai yang baharu | Sambungan ke Bab 6.1: Raja Ali dan pengasasan Johor Riau. Gelaran Sultan Alauddin Riayat Shah I mengikut buku teks KSSM. |
| 8. Cahaya di tebing | Epilog di luar Bab 5. Ringkasan zaman selepas kesultanan merujuk MBMB dan penyenaraian bersama George Town merujuk UNESCO. |

Perbuatan pemain, barang yang dipegang dan gerak watak ialah dramatisasi. Urutan pasar, istana dan hubungan luar menunjukkan beberapa aspek kehidupan dalam zaman yang sama, bukan susunan tarikh peristiwa.

## Audio
Narasi Bahasa Melayu Malaysia dijana dengan suara sintetik. Narasi dan kapsyen dipendekkan kepada satu idea pada satu masa. Butiran lanjut kekal dalam Catatan. Tahun disebut secara penuh dalam rakaman; muzik dihentikan ketika narator bercakap. Muzik latar ialah instrumental asal yang dibuat untuk cerita ini. Kedua-dua trek disimpan bersama aplikasi; semasa bermain, tiada teks dihantar ke perkhidmatan suara.
