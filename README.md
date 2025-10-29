# Coverage Tutorial 4 - Namira Aulia
![Coverage](screenshot/coverage.png)



# Pertanyaan Tutorial 6 - Namira Aulia - Advanced Git
1. Setelah perintah **git cherry-pick** 20dc829 dijalankan pada branch feat tutorial-6, isi file index.vue di branch tersebut akan berubah menjadi sama dengan versi file dari commit 20dc829 (yaitu commit "tutorial 6: add head" dari branch tutorial6-for-cherrypick).
File index.vue yang awalnya kosong di feat/tutorial-6, sekarang berisi kode hasil commit yang diambil, yaitu:
```bash
<template>
  <div>
    <h1>Tutorial 6 [NPM]</h1>
  </div>
</template>
```
Git juga membuat commit baru di branch feat/tutorial-6 dengan pesan commit yang sama ("tutorial 6: add head") tapi dengan ID commit berbeda, karena setiap branch punya histori commit-nya sendiri.

Apakah kita bisa melakukan cherry-pick tanpa harus melakukan commit?

Tidak bisa secara langsung.
Cherry-pick selalu membuat commit baru di branch saat ini sebagai hasil dari commit yang diambil. Namun terdapat opsi tambahan jika ingin hanya mengambil perubahan tanpa langsung membuat commit: 
```git cherry-pick <commit-id> --no-commit```

referensi: https://stackoverflow.com/questions/32333383/git-cherry-pick-to-working-copy-without-commit

Dengan opsi --no-commit:
- Git akan menerapkan perubahan dari commit tersebut ke working directory,
- Tapi tidak langsung membuat commit baru, bisa ubah dulu, cek dulu, lalu commit manual dengan pesan sendiri.


2. Kedua branch (feat/tutorial-6 dan tutorial6-for-merge) mengubah baris kode yang sama pada file yang sama (index.vue), sehingga Git tidak bisa memutuskan secara otomatis perubahan mana yang harus dipertahankan.
referensi: https://www.dicoding.com/blog/berdamai-dengan-merge-conflict/ 



3. Pada saat saya melakukan proses rebase di tutorial 6, misalnya ketika saya mencoba melakukan rebase dari branch tutorial6-rebase-2 ke tutorial6-rebase-1, proses tersebut sempat terhenti karena terjadi konflik pada file rebase.vue. Dalam situasi tersebut, terdapat tiga perintah yang dapat digunakan untuk mengatasi konflik, yaitu git rebase --continue, git rebase --skip, dan git rebase --abort.

Apabila saya sudah menyelesaikan konflik secara manual dan menandai file yang telah diperbaiki dengan perintah git add, maka saya dapat melanjutkan proses rebase menggunakan git rebase --continue. Namun, jika commit yang menyebabkan konflik tersebut tidak terlalu penting dan ingin saya lewati, saya dapat menggunakan perintah git rebase --skip agar Git melewati commit tersebut tanpa memasukkannya ke hasil akhir. Sementara itu, apabila konflik yang terjadi terlalu kompleks atau saya ingin membatalkan seluruh proses rebase dan mengembalikan kondisi repository seperti sebelum rebase dimulai, saya dapat menggunakan git rebase --abort.

Dengan demikian, perintah --continue digunakan untuk melanjutkan proses setelah konflik diselesaikan, --skip untuk melewati commit yang bermasalah, dan --abort untuk membatalkan seluruh proses rebase secara keseluruhan.

referensi: 
- https://medium.com/@storagefaqs/rebase-bcb5c73485c8
- https://docs.github.com/en/enterprise-cloud@latest/get-started/using-git/resolving-merge-conflicts-after-a-git-rebase


4. ![Git](screenshot/gitmergerebase.png)

Perbedaan utama antara Git Merge dan Git Rebase terletak pada cara keduanya menggabungkan riwayat perubahan dari satu branch ke branch lain.

Ketika saya menggunakan Git Merge, Git akan membuat sebuah commit baru yang disebut merge commit untuk menggabungkan dua riwayat perubahan tanpa mengubah commit yang sudah ada. Dengan cara ini, riwayat commit akan tetap menunjukkan percabangan (branching) yang pernah terjadi. Sebagai contoh, ketika saya melakukan merge dari branch tutorial6-merge-2 ke tutorial6-merge-1, hasil dari git log --oneline akan menampilkan struktur bercabang dengan tambahan satu commit baru bertuliskan “Merge branch 'tutorial6-merge-2' into tutorial6-merge-1”.

Sementara itu, ketika saya menggunakan Git Rebase, Git akan “memindahkan” atau menulis ulang (rewrite) riwayat commit dari branch saya ke atas commit terakhir di branch tujuan. Dengan kata lain, rebase membuat riwayat commit tampak seperti dikerjakan secara berurutan tanpa percabangan. Misalnya, setelah saya melakukan rebase dari tutorial6-rebase-2 ke tutorial6-rebase-1, hasil dari git log --oneline akan tampak seperti urutan linear dari commit tutorial6-rebase-1 diikuti oleh commit-commit dari tutorial6-rebase-2, tanpa ada commit “merge” tambahan.

Secara ilustratif, merge dapat digambarkan seperti dua jalan yang bergabung dengan sebuah persimpangan (membentuk cabang yang menyatu), sedangkan rebase seperti menyusun ulang jalur sehingga tampak seperti satu jalan lurus tanpa percabangan.

referensi: 
- https://medium.com/codeacademia/pahami-perbedaan-git-merge-dan-rebase-6ef9dea923b9
- https://medium.com/@hakimamarullah/git-branching-strategies-merging-vs-rebasing-7d4b25b7359c


5. Pada langkah tersebut, saya tidak dapat berpindah dari branch tutorial6-stash-1 ke branch feat/tutorial-6 karena terdapat perubahan pada file stash.vue yang belum saya commit. Git mencegah saya melakukan checkout ke branch lain karena hal itu dapat menyebabkan perubahan yang belum disimpan (uncommitted changes) tertimpa dan hilang. Untuk mengatasi hal ini, saya menjalankan perintah git stash yang berfungsi menyimpan sementara perubahan yang belum di-commit ke dalam area penyimpanan khusus (stash stack). Setelah menjalankan git stash, kondisi working directory saya kembali bersih, sehingga saya bisa berpindah ke branch feat/tutorial-6 tanpa konflik.

Jika saya tidak menjalankan git stash pop, maka perubahan yang telah saya simpan melalui git stash tetap akan tersimpan di daftar stash dan tidak akan muncul kembali di working directory. Dengan kata lain, perubahan itu masih aman di penyimpanan sementara, tetapi belum diterapkan kembali ke file kerja saya. Saya bisa melihatnya kapan saja dengan perintah git stash list dan mengembalikannya ke kondisi semula menggunakan git stash pop atau git stash apply bila saya ingin melanjutkan pengerjaan di kemudian hari.

referensi: 
- https://www.atlassian.com/git/tutorials/saving-changes/git-stash
- https://refine.dev/blog/git-stash/



6. Berdasarkan hasil git log saya, setelah melakukan beberapa commit seperti “tutorial6: add first line in reset.vue” dan “tutorial6: add second line in reset.vue”, saya menjalankan perintah git reset --hard 02c22f5, yang mengembalikan branch ke kondisi commit pertama tersebut. Dalam Git, terdapat tiga tipe utama dari Git Reset, yaitu soft, mixed, dan hard.

Pertama, git reset --soft digunakan untuk memindahkan HEAD ke commit tertentu tanpa menghapus perubahan di staging area. Misalnya, jika saya ingin membatalkan commit “add second line” tetapi tetap ingin file reset.vue tetap siap di-commit ulang, saya bisa memakai git reset --soft 02c22f5. Kedua, git reset --mixed (opsi default) akan memindahkan HEAD ke commit tertentu dan menghapus perubahan dari staging area, tetapi tetap mempertahankan modifikasi di working directory. Jadi, file reset.vue masih akan berisi dua baris, hanya saja belum ter-stage. Ketiga, git reset --hard — seperti yang saya gunakan — menghapus semua perubahan di staging area dan working directory, sehingga kode saya kembali persis seperti pada commit “add first line in reset.vue”. Karena itu, setelah perintah git reset --hard 02c22f5, baris kedua di reset.vue hilang dan repositori saya sepenuhnya kembali ke kondisi commit tersebut.

referensi: https://stackoverflow.com/questions/3528245/whats-the-difference-between-git-reset-mixed-soft-and-hard


7. Berdasarkan hasil git reflog saya, terlihat bahwa setelah melakukan beberapa commit berurutan — mulai dari “tutorial6: 1st commit for a.vue” hingga “tutorial6: 5th commit for e.vue” — saya menjalankan perintah git revert 1eb4bf2, yaitu commit “tutorial6: 2nd commit for b.vue”. Setelah perintah tersebut dijalankan, muncul commit baru bernama “Revert 'tutorial6: 2nd commit for b.vue’” dengan hash bce65ab. Commit ini berfungsi membalikkan perubahan yang dilakukan pada commit 1eb4bf2, sehingga file b.vue dihapus dari direktori.

Dari proses ini, dapat disimpulkan bahwa Git Revert adalah perintah yang digunakan untuk membatalkan perubahan dari commit tertentu dengan cara membuat commit baru yang berisi kebalikan dari commit yang direvert. Artinya, histori commit tetap terjaga dan tidak ada commit yang dihapus, sehingga aman digunakan di repositori bersama.

Berbeda dengan itu, Git Reset seperti yang saya gunakan sebelumnya (misalnya git reset --hard 02c22f5), akan mengubah histori commit dengan memindahkan HEAD ke commit tertentu dan dapat menghapus commit-commit setelahnya. Akibatnya, commit yang diremove tidak akan muncul lagi di log utama. Jadi, jika git reset digunakan untuk benar-benar menghapus jejak commit, maka git revert digunakan untuk membatalkan perubahan tanpa menghapus sejarah commit yang sudah ada.

referensi: https://www.petanikode.com/git-checkout-reset-revert/


8. ![Git](screenshot/git.png)

Pada bagian Git Flow and Branching ini, alur commit menggambarkan bagaimana proses pengembangan dilakukan secara terstruktur menggunakan beberapa branch yang memiliki fungsi berbeda. 
- Awalnya, branch feat/tutorial-6 digabungkan ke main sebagai branch utama yang berisi kode dan siap digunakan. 
- Setelah itu, dibuat branch development dari main untuk menjadi tempat penggabungan dan pengujian berbagai fitur sebelum dirilis ke production. 
- Dari branch development inilah kemudian dibuat beberapa branch fitur, yaitu feature-a dan feature-b. 
- Pada branch feature-a, saya menambahkan baris kode baru di file base.vue, lalu melakukan commit dan merge request ke development. 
- Setelah perubahan dari feature-a berhasil digabung, saya membuat branch feature-b untuk mengerjakan fitur lain di file yang sama. Namun, saat melakukan git pull origin development --rebase, muncul konflik karena file tersebut sudah diubah pada feature-a. 
- Konflik kemudian saya selesaikan dengan memilih accept both changes sehingga kedua perubahan dari feature-a dan feature-b dapat digabungkan. 
- Setelah itu, proses rebase dilanjutkan dengan git rebase --continue, dan hasil akhirnya di-push serta di-merge ke branch development. 
Alur ini menunjukkan bagaimana Git Flow membantu menjaga kerapian dan keteraturan proses pengembangan dengan memisahkan branch utama, branch pengujian, serta branch untuk setiap fitur yang dikerjakan oleh individu secara mandiri.

referensi: https://medium.com/@antoeldi/konsep-dasar-git-dan-gitflow-71e33cea6a5f


9. ![Git](screenshot/gitkelompok.png)

Git Flow digunakan agar setiap anggota dapat bekerja secara paralel tanpa mengganggu branch utama. Alurnya seperti berikut:
- main branch
    - Menyimpan kode yang sudah stabil dan siap dideploy.
    - Hanya menerima merge dari development setelah seluruh fitur diuji dan dinyatakan aman.
- development branch
    - Tempat untuk menggabungkan (merge) semua fitur dari tiap anggota tim (A–E).
    - Setelah semua fitur terintegrasi dengan baik dan lulus pengujian, barulah merge ke main.
- feature branches (feature-A s.d. feature-E)
    - Masing-masing anggota membuat branch sendiri berdasarkan development.
    - Semua pengerjaan fitur dilakukan di branch ini agar tidak mengganggu anggota lain.

Skenario Langkah Kerja
- Inisialisasi Proyek
    - Branch utama: main dibuat oleh ketua tim (misalnya orang A).
    - Kemudian dibuat branch development dari main.

- Pembuatan Branch Fitur oleh Tiap Anggota
    - A membuat feature-A
    - B membuat feature-B
    - C membuat feature-C
    - D membuat feature-D
    - E membuat feature-E
    
    Semua branch ini dibuat dari development.

- Proses Pengerjaan
    - Masing-masing anggota mengerjakan modul atau halaman berbeda di branch mereka (misalnya A mengerjakan halaman login, B dashboard, C profile, dll).
    - Setelah selesai, setiap orang melakukan:
        - git add .
        - git commit -m "feat-[nama]: implement fitur ..."
        - git push origin feature-[nama]

- Merge Request ke Development
    - Tiap anggota membuat Merge Request (MR) dari feature-[nama] ke development.
    - Setelah review dan fix conflict (jika ada), merge dilakukan dengan opsi squash commit.

- Integrasi dan Testing
    - Setelah semua fitur A–E sudah di-merge, tim melakukan testing di development.
    - Jika ditemukan bug kecil, perbaikan dilakukan langsung di development

- Deployment
    - Setelah testing selesai dan dinyatakan sudah aman, branch development di-merge ke main.
    - Branch main inilah yang siap dideploy ke server/production.

referensi: https://medium.com/@antoeldi/konsep-dasar-git-dan-gitflow-71e33cea6a5f
