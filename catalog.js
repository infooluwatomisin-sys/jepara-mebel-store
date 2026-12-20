'use strict';
const profile = 'https://www.tiktok.com/@kursijatigreada';
const posts = {
  0: 'photo/7720212133111205138',
  1: 'video/7717628028792196372',
  9: 'video/7687851565729729813',
  25: 'photo/7676005089550552327',
  29: 'photo/7662147811386920199',
  30: 'photo/7661844657592077586',
  31: 'photo/7661098438997691666'
};
const categories = ['Semua','Ruang Tamu','Ruang Makan','Teras','Lemari & TV'];
const types = ['Semua','Foto Toko','Katalog','Video'];
const posterIds = new Set('29-0 29-2 29-4 29-6 29-8 29-10 29-12 30-1 30-2 30-3'.split(' '));
// The first image sets the product crop. All originals stay available in the viewer.
function piece(id, name, category, code, files, description, y=58, scale=100, x=50) {
  return {id, name, category, code, photos:files.split(' '), description, y, scale, x};
}
const catalogue = [
  piece('madura','Kursi Tamu Madura',1,'A','29-8 29-9','Ukiran keemasan pada sandaran dan meja menjadi pusat perhatian. Kursi panjang dan kursi tunggal bisa ditata saling berhadapan.',54.8,103),
  piece('bulat','Meja Makan Bulat',2,'X','29-10 25-10 29-11','Meja bundar dengan kaki tengah dan kursi bersandaran lengkung. Bentuknya membuat semua yang duduk bisa saling berhadapan.',56.4,105),
  piece('betawi','Kursi Teras Betawi',3,'Z','29-12 29-13 0-0','Empat kursi dengan sandaran melengkung dan bilah kayu mengelilingi meja bundar. Pas untuk menikmati kopi di teras teduh.',61.3,102),
  piece('gelung','Kursi Sudut Gelung',1,'V','29-4 31-4 29-5','Dudukannya mengikuti sudut ruangan. Ukiran bulat pada sandaran berpadu dengan bantalan abu-abu dan meja berambalan.',56.9,118),
  piece('bagong','Kursi Sudut Bagong',1,'Q','29-0 29-1 31-1 25-15','Sulur ukiran membingkai sandaran hingga sandaran tangan. Meja persegi panjang melengkapi susunan kursi berbentuk L.',58.0,121),
  piece('rahwono','Bale Bale Rahwono',1,'AC','29-6 25-14 29-7','Bale-bale dengan sandaran tinggi bermotif sulur, dudukan panjang, dan laci di bawah dudukan.',59.3,105),
  piece('tv-200','Meja TV 200 cm',4,'','30-3','Meja televisi panjang dengan laci di tengah dan pintu berukir di kedua sisi. Cocok untuk menata perangkat dan menyimpan aksesori ruang keluarga.',56.4,102),
  piece('tv-150','Meja TV 150 cm',4,'','30-2','Panel ukiran simetris menghiasi bagian depan meja TV. Panjang 150 cm untuk ruang keluarga yang lebih ringkas.',63.5,123),
  piece('almari-sudut','Almari Sudut',4,'AO','29-2 29-3','Lemari pajangan dengan pintu kaca, mahkota ukir, dan bagian bawah tertutup. Bentuknya mengikuti sudut ruangan.',19.6,214,73.8),
  piece('oval','Meja Makan Oval',2,'F','25-9','Bidang meja oval berwarna gelap dengan tepi keemasan. Motif pada sandaran kursi senada dengan hiasan kaki meja.',63),
  piece('kembang','Meja Makan Motif',2,'E','25-11','Motif terang di bagian tengah meja memberi kontras pada bingkai kayu cokelat. Kursi bersandaran tinggi melengkapi set ini.',58),
  piece('almari-jam','Almari Jam',4,'','30-1','Jam berdiri dengan bingkai berukir dan aksen emas. Kaca memanjang menampilkan bandul di bawah muka jam.',33,220,72),
  piece('ukir','Set Tamu Ukir Minimalis',1,'AE','31-0 25-7','Sandaran dan panel samping berukir dengan bantalan bermotif jingga. Susunannya mengelilingi meja tamu persegi panjang.',64),
  piece('abu','Set Tamu Abu-Abu',1,'36','25-8','Kursi panjang dengan puncak sandaran berukir, dudukan abu-abu, dan bantal kecil berwarna senada.',62),
  piece('krem','Kursi Sudut Krem',1,'J','31-2 25-13','Dudukan krem dengan bantal bercorak terang. Meja persegi panjang memiliki rak terbuka untuk menyimpan buku dan majalah.',66),
  piece('hitam','Kursi Sudut Hitam Emas',1,'P','31-3','Rangka gelap dan motif keemasan pada sandaran berpadu dengan bantalan cokelat dan meja berhias motif serupa.',61),
  piece('hijau','Kursi Sudut Hijau',1,'H','31-5 25-12','Dudukan hijau terang dan bantal hijau menonjolkan motif daun berwarna emas pada sandaran gelap.',59),
  piece('jingga','Kursi Sudut Jingga',1,'I','31-6','Dudukan jingga memberi aksen hangat pada rangka cokelat tua. Motif meja mengulang pola pada sandaran.',65),
  piece('daun','Kursi Sudut Motif Daun',1,'O','31-7','Hiasan daun keemasan pada meja dan sandaran dipadukan dengan dudukan cokelat dan bantal bermotif.',61),
  piece('bunga','Kursi Sudut Corak Bunga',1,'G','31-8','Corak bunga pada dudukan dan bantal menyatu dengan ukiran sandaran. Meja dilengkapi ambalan terbuka.',61),
  piece('merah','Kursi Sudut Merah',1,'T','31-9','Bantalan merah cerah menonjol di atas rangka kayu gelap. Meja berpermukaan polos memperlihatkan serat kayu.',63),
  piece('panjang','Meja Makan Persegi Panjang',2,'','1','Set meja panjang dengan kursi bersandaran panel kayu. Tonton video toko untuk melihat susunan meja dan kursinya.',61),
  piece('madura-emas','Kursi Madura Cokelat Emas',1,'AB','9','Kursi panjang berukir dengan bantalan terang. Lihat videonya untuk mengamati sandaran dan detail warna.',67)
];
// Reposts stay in the complete gallery. Show just one copy in the product details.
const alternate = new Map([
  ['29-11','25-10'],['29-5','31-4'],['25-15','29-1'],['29-7','25-14'],['25-7','31-0']
]);
const byId = id => catalogue.find(p=>p.id===id);
const photos = catalogue.flatMap(product=>product.photos.map((id,idx)=>({
  id, product, idx, type:posterIds.has(id)?2:id.includes('-')?1:3,
  post:profile+'/'+posts[id.split('-')[0]]
})));
for(const p of catalogue)p.photos=p.photos.filter(id=>!alternate.has(id));
const photoById = id=>photos.find(photo=>photo.id===id);
// Start with distinct showroom views, then include the other posts and catalogue cards.
const featured = '29-9 25-10 31-4 29-13 25-14 31-2 31-3 29-3 25-9 25-11 31-0 25-8 31-1 31-5 31-6 31-7 31-8 31-9 1 9'.split(' ');
const gallery = [...featured.map(photoById), ...photos.filter(p=>!featured.includes(p.id)).sort((a,b)=>b.type-a.type)];
