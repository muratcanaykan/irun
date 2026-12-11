// Sayfa çizilmeden önce kayıtlı temayı uygular, böylece açılışta beyaz parlama olmaz.
// Bu yüzden <head> içinde defer olmadan yükleniyor.
(function () {
  const root = document.documentElement;
  root.classList.add('js');

  try {
    const savedTheme = localStorage.getItem('irun-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      root.classList.add('theme-' + savedTheme);
    }
  } catch (error) {
    // localStorage kapalıysa sistem temasıyla devam ediyoruz
  }
})();
