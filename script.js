const CONFIG = {
  senderName: "Sandy Anandra Putra",
  partnerName: "Della Sekar Ayuningtyas",
  nickname: "Della Sekar Ayuningtyas",
  birthday: { month: 6, day: 25 },
  anniversary: { month: 6, day: 25 },
  unlock: { month: 6, day: 25, hour: 0, minute: 0 },
  previewMode: true,
  title: "Selamat Ulang Tahun, Della Sekar Ayuningtyas ❤️",
};

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
let playing = false;

window.addEventListener("load", () => setTimeout(() => $("#loader").classList.add("hidden"), 1100));
$("#year").textContent = new Date().getFullYear();
$("#partnerName").textContent = CONFIG.partnerName;

const gate = $("#birthdayGate");
const gateOpen = $("#gateOpen");
function getUnlockDate() {
  const now = new Date();
  return new Date(now.getFullYear(), CONFIG.unlock.month - 1, CONFIG.unlock.day, CONFIG.unlock.hour, CONFIG.unlock.minute, 0);
}
function unlockContent(playAfterUnlock = false) {
  document.body.classList.remove("content-locked");
  gate?.classList.add("unlocked");
  if (playAfterUnlock && !playing) toggleMusic();
}
function updateGateCountdown() {
  if (!gate) return;
  const now = new Date();
  const unlockDate = getUnlockDate();
  const distance = unlockDate - now;
  if (distance <= 0) {
    $("#gateDays").textContent = "000";
    $("#gateHours").textContent = "00";
    $("#gateMinutes").textContent = "00";
    $("#gateSeconds").textContent = "00";
    gateOpen.classList.add("ready");
    gateOpen.disabled = false;
    gateOpen.textContent = "Buka Kejutan ❤️";
    return;
  }
  const values = {
    gateDays: Math.floor(distance / 86400000),
    gateHours: Math.floor(distance / 3600000) % 24,
    gateMinutes: Math.floor(distance / 60000) % 60,
    gateSeconds: Math.floor(distance / 1000) % 60,
  };
  Object.entries(values).forEach(([key, value]) => {
    $("#" + key).textContent = String(value).padStart(key === "gateDays" ? 3 : 2, "0");
  });
  gateOpen.classList.toggle("ready", CONFIG.previewMode);
  gateOpen.disabled = !CONFIG.previewMode;
  gateOpen.textContent = CONFIG.previewMode ? "Buka Sekarang ❤️" : "Belum Waktunya ❤️";
}
if (gateOpen) {
  updateGateCountdown();
  setInterval(updateGateCountdown, 1000);
  if (getUnlockDate() <= new Date()) gateOpen.classList.add("ready");
  gateOpen.addEventListener("click", () => {
    if (CONFIG.previewMode || getUnlockDate() <= new Date()) unlockContent(true);
  });
}

// Judul diketik setelah layar pembuka selesai.
setTimeout(() => {
  let i = 0;
  const target = $("#typingTitle");
  const type = () => {
    target.textContent = CONFIG.title.slice(0, i++);
    if (i <= CONFIG.title.length) setTimeout(type, i < 10 ? 85 : 55);
  };
  type();
}, 1250);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 },
);
$$(".reveal").forEach((el, index) => {
  el.style.transitionDelay = `${Math.min(index % 4, 3) * 80}ms`;
  observer.observe(el);
});

window.addEventListener(
  "scroll",
  () => {
    $(".topbar").classList.toggle("scrolled", scrollY > 40);
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    $("#scrollProgress").style.width = `${maxScroll ? (scrollY / maxScroll) * 100 : 0}%`;
    const seal = $(".hero-seal");
    if (seal && scrollY < innerHeight) seal.style.translate = `0 ${scrollY * 0.12}px`;
  },
  { passive: true },
);

// Cahaya mengikuti pointer sebagai lapisan atmosfer yang sangat halus.
window.addEventListener(
  "pointermove",
  (event) => {
    $("#cursorGlow").style.left = `${event.clientX}px`;
    $("#cursorGlow").style.top = `${event.clientY}px`;
    if (matchMedia("(pointer: fine)").matches) {
      $$(".parallax-photo").forEach((photo) => {
        const depth = Number(photo.dataset.depth || 0);
        const baseRotation = photo.classList.contains("hero-memory-left") ? -7 : 6;
        const x = (event.clientX - innerWidth / 2) * depth;
        const y = (event.clientY - innerHeight / 2) * depth;
        photo.style.transform = `translate(${x}px, ${y}px) rotate(${baseRotation}deg)`;
      });
    }
  },
  { passive: true },
);

// Langit kanvas: bintang lembut dengan gerak parallax kecil.
const canvas = $("#sky");
const ctx = canvas.getContext("2d");
let stars = [];
function resizeSky() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  stars = Array.from({ length: Math.min(90, Math.round(innerWidth / 14)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.3 + 0.25,
    a: Math.random() * 0.55 + 0.15,
    s: Math.random() * 0.008 + 0.003,
  }));
}
function drawSky(time = 0) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  stars.forEach((star, i) => {
    const alpha = star.a + Math.sin(time * star.s + i) * 0.16;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(200,155,86,${Math.max(0.05, alpha)})`;
    ctx.fill();
  });
  requestAnimationFrame(drawSky);
}
resizeSky();
drawSky();
window.addEventListener("resize", resizeSky);

function makeHeart(burst = false) {
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = Math.random() > 0.35 ? "♥" : "♡";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${10 + Math.random() * (burst ? 24 : 13)}px`;
  heart.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
  heart.style.animationDuration = `${burst ? 3 + Math.random() * 3 : 8 + Math.random() * 7}s`;
  $("#heartField").appendChild(heart);
  heart.addEventListener("animationend", () => heart.remove());
}
setInterval(() => makeHeart(), 1300);

// Galeri: tombol, drag/scroll, keyboard, dan lightbox fullscreen.
const track = $("#galleryTrack");
const cards = $$(".photo-card");
const step = () => cards[0].getBoundingClientRect().width + 22;
$(".slider-arrow.next").addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
$(".slider-arrow.prev").addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));

const lightbox = $("#lightbox");
let activePhoto = 0;
function showPhoto(index) {
  activePhoto = (index + cards.length) % cards.length;
  const source = $("img", cards[activePhoto]);
  $("figure img", lightbox).src = source.src.replace(/w=900/, "w=1800");
  $("figure img", lightbox).alt = source.alt;
  $("figcaption", lightbox).textContent = $("span", cards[activePhoto]).innerText.replace(/^\d+\s*/, "");
  if (!lightbox.open) lightbox.showModal();
}
cards.forEach((card, i) => card.addEventListener("click", () => showPhoto(i)));
$(".lightbox-close").addEventListener("click", () => lightbox.close());
$(".lightbox-next").addEventListener("click", () => showPhoto(activePhoto + 1));
$(".lightbox-prev").addEventListener("click", () => showPhoto(activePhoto - 1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
document.addEventListener("keydown", (event) => {
  if (!lightbox.open) return;
  if (event.key === "ArrowRight") showPhoto(activePhoto + 1);
  if (event.key === "ArrowLeft") showPhoto(activePhoto - 1);
});

// Kartu alasan merespons arah pointer dan kembali rata saat ditinggalkan.
if (matchMedia("(pointer: fine)").matches) {
  $$(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
}

const wishes = [
  "Semoga langkahmu selalu dipertemukan dengan hal-hal yang membuat hatimu tenang.",
  "Semoga semua hal baik yang kamu berikan kembali kepadamu berkali-kali lipat.",
  "Semoga kamu tak pernah lupa betapa berharga dan dicintainya dirimu.",
  "Semoga mimpimu tumbuh besar, dan aku masih ada di sampingmu saat semuanya menjadi nyata.",
  "Semoga tahun ini memberimu lebih banyak tawa, pelukan hangat, dan alasan untuk bersyukur.",
  "Semoga kita selalu menemukan jalan pulang yang sama: satu sama lain.",
];
let wishIndex = 0;
$("#wishJar").addEventListener("click", () => {
  const jar = $("#wishJar");
  const note = $("#wishNote");
  jar.style.animation = "jarShake .55s ease";
  note.classList.add("changing");
  setTimeout(() => {
    wishIndex = (wishIndex + 1) % wishes.length;
    $("span", note).textContent = `Harapan #${String(wishIndex + 1).padStart(2, "0")}`;
    $("p", note).textContent = wishes[wishIndex];
    note.classList.remove("changing");
    jar.style.animation = "";
    for (let i = 0; i < 5; i++) setTimeout(() => makeHeart(true), i * 70);
  }, 380);
});

// Pemutar lagu asli; browser tetap meminta interaksi pengguna sebelum audio boleh dimulai.
const loveSong = $("#loveSong");
if (loveSong) loveSong.loop = true;
function toggleMusic() {
  if (!loveSong) return;
  playing = loveSong.paused;
  const button = $("#musicToggle");
  button.classList.toggle("playing", playing);
  button.setAttribute("aria-pressed", playing);
  button.setAttribute("aria-label", playing ? "Jeda musik" : "Putar musik");
  $(".music-label").textContent = playing ? "Jeda lagu kita" : "Putar lagu kita";
  if (playing) {
    loveSong.volume = 0.72;
    loveSong.play().catch(() => {
      playing = false;
      button.classList.remove("playing");
      button.setAttribute("aria-pressed", "false");
      $(".music-label").textContent = "Putar lagu kita";
    });
  } else {
    loveSong.pause();
  }
}
$("#musicToggle").addEventListener("click", toggleMusic);
// Interaksi pertama pada tombol utama menyalakan musik secara halus.
$(".primary-button").addEventListener(
  "click",
  () => {
    if (!playing) toggleMusic();
  },
  { once: true },
);

// Video romantis: custom play, suara, dan progress bar.
const momentVideo = $("#momentVideo");
const videoFrame = $(".video-frame");
const videoPlay = $("#videoPlay");
const videoSound = $("#videoSound");
const videoProgress = $("#videoProgress");
if (momentVideo && videoPlay) {
  momentVideo.muted = true;
  let resumeMusicAfterVideo = false;
  const syncVideoState = () => {
    videoFrame.classList.toggle("playing", !momentVideo.paused);
    videoPlay.setAttribute("aria-label", momentVideo.paused ? "Putar video A Moment For U" : "Jeda video A Moment For U");
  };
  const resumeBackgroundSong = () => {
    if (resumeMusicAfterVideo && loveSong?.paused) {
      resumeMusicAfterVideo = false;
      toggleMusic();
    }
  };
  const toggleVideo = () => {
    if (momentVideo.paused) {
      resumeMusicAfterVideo = Boolean(loveSong && !loveSong.paused);
      if (resumeMusicAfterVideo) toggleMusic();
      momentVideo.play();
    } else {
      momentVideo.pause();
    }
  };
  videoPlay.addEventListener("click", toggleVideo);
  momentVideo.addEventListener("click", toggleVideo);
  momentVideo.addEventListener("play", syncVideoState);
  momentVideo.addEventListener("pause", () => {
    syncVideoState();
    resumeBackgroundSong();
  });
  momentVideo.addEventListener("ended", () => {
    syncVideoState();
    resumeBackgroundSong();
  });
  momentVideo.addEventListener("timeupdate", () => {
    const percent = momentVideo.duration ? (momentVideo.currentTime / momentVideo.duration) * 100 : 0;
    videoProgress.style.width = `${percent}%`;
  });
  videoSound.addEventListener("click", () => {
    momentVideo.muted = !momentVideo.muted;
    videoSound.textContent = `suara: ${momentVideo.muted ? "off" : "on"}`;
    videoSound.setAttribute("aria-label", momentVideo.muted ? "Aktifkan suara video" : "Matikan suara video");
  });
}

function confettiBurst() {
  const colors = ["#b84f69", "#f2b9c5", "#c89b56", "#fff7f2", "#7b3a4c"];
  for (let i = 0; i < 120; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty("--x", `${-150 + Math.random() * 300}px`);
    piece.style.setProperty("--r", `${Math.random() * 900}deg`);
    piece.style.setProperty("--duration", `${2.8 + Math.random() * 2.8}s`);
    document.body.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
  for (let i = 0; i < 35; i++) setTimeout(() => makeHeart(true), i * 55);
}
$("#surpriseButton").addEventListener("click", () => {
  $(".surprise-section").classList.add("opened");
  $("#surpriseMessage").classList.add("show");
  $("#surpriseButton").textContent = "Kejutan ini milikmu ❤️";
  confettiBurst();
});
