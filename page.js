const motion = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;


async function syncMotion() {
  if (motion.matches) {
    root.classList.add("static-hero");
    window.dispatchEvent(new Event("scroll"));
    brollVideo.pause();
    brollVideo.removeAttribute("src");
    brollVideo.load();
    brollRequested = false;
    return;
  }

  if (nearVideo) loadBroll();
  if (videoVisible) brollVideo.play().catch(() => {});

  try {
    root.classList.remove("static-hero");
    const scene = await import("./script.js");
    if (!motion.matches) scene.activate();
  } catch (error) {
    root.classList.add("static-hero");
    console.warn("Using static hero", error);
  }
}

let nearVideo = false;
let videoVisible = false;

/* =========================================================
   B-ROLL LAZY LOADING
   ---------------------------------------------------------
   The 2 MB video starts downloading only when the section is
   about one viewport away. This keeps the initial 3D experience
   from competing with the video for bandwidth.
========================================================= */

const brollSection =
  document.querySelector("#broll");

const brollVideo =
  document.querySelector("#broll-video");

let brollRequested = false;

function loadBroll() {

  if (
    !brollSection ||
    !brollVideo ||
    motion.matches ||
    brollRequested
  ) {
    return;
  }

  brollRequested = true;

  brollVideo.src =
    "video/broll.mp4";

  brollVideo.load();

  const markReady = () => {
    brollSection.classList.add(
      "is-ready"
    );
  };

  brollVideo.addEventListener(
    "canplay",
    markReady,
    { once: true }
  );

}


/*
  Begin downloading when the B-roll section is roughly
  one viewport away from view.
*/
if (
  brollSection &&
  brollVideo &&
  "IntersectionObserver" in window
) {

  const brollLoadObserver =
    new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(
          (entry) => {

            if (entry.isIntersecting) {
              nearVideo = true;
              loadBroll();
              observer.disconnect();
            }

          }
        );

      },
      {
        root: null,
        rootMargin: "100% 0px",
        threshold: 0
      }
    );

  brollLoadObserver.observe(
    brollSection
  );

} else {

  /*
    Older-browser fallback.
  */
  window.addEventListener(
    "load",
    () => {
      setTimeout(
        loadBroll,
        1200
      );
    },
    { once: true }
  );

}


/*
  Play only when the video section is visible.
  Pause when it leaves the viewport.
*/
if (
  brollSection &&
  brollVideo &&
  "IntersectionObserver" in window
) {

  const brollPlayObserver =
    new IntersectionObserver(
      (entries) => {

        entries.forEach(
          (entry) => {

            videoVisible = entry.isIntersecting && entry.intersectionRatio > 0.18;
            if (videoVisible && !motion.matches) {

              loadBroll();

              brollVideo
                .play()
                .catch(() => {});

            } else {

              brollVideo.pause();

            }

          }
        );

      },
      {
        threshold: [
          0,
          0.18,
          0.5,
          1
        ]
      }
    );

  brollPlayObserver.observe(
    brollSection
  );

}


/*
  Fade the video in once enough data is available.
*/
if (brollVideo) {

  brollVideo.addEventListener(
    "playing",
    () => {

      if (brollSection) {
        brollSection.classList.add(
          "is-ready"
        );
      }

    }
  );

}

motion.addEventListener("change", syncMotion);
syncMotion();
