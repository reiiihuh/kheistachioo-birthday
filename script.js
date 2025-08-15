document.addEventListener("DOMContentLoaded", () => {
    const openBtn = document.getElementById("openBtn");
    const coverFront = document.getElementById("coverFront");
    const coverBack = document.getElementById("coverBack");
    const pages = Array.from(document.querySelectorAll(".page.inner")).sort(
      (a, b) => +a.dataset.index - +b.dataset.index
    );
  
    const nextBtn = document.getElementById("nextBtn");
    const prevBtn = document.getElementById("prevBtn");
    const navigation = document.querySelector(".navigation");
    const playPauseBtn = document.getElementById("playPauseBtn");
    const audio = document.getElementById("audioPlayer");
    const audioPopup = document.getElementById("audioPopup");
    const songTitle = document.getElementById("songTitle");
  
    let currentPage = -1; // -1 = cover depan, 0-3 = halaman 1-4
    let zIndex = 1;
    const totalPages = pages.length;
    let isFlipping = false;
  
    console.log("=== INIT DEBUG ===");
    console.log("Total Pages:", totalPages);
    console.log("Pages array:", pages.map(p => p.dataset.index));
  
    // ====== Utility Functions ======
    function flip(element, rotation) {
      console.log(`Flipping element to ${rotation} degrees`);
      return gsap.to(element, {
        rotationY: rotation,
        duration: 1.2,
        ease: "power2.inOut",
        transformOrigin: "left center",
        onStart: () => {
          element.style.zIndex = ++zIndex;
          console.log(`Element z-index set to: ${zIndex}`);
        },
      });
    }
  
    function flipCover(open) {
      console.log(`Flipping cover front: ${open ? 'OPEN' : 'CLOSE'}`);
      return flip(coverFront, open ? -180 : 0);
    }
  
    function flipBackCover(open) {
      console.log(`Flipping cover back: ${open ? 'OPEN' : 'CLOSE'}`);
      return flip(coverBack, open ? -180 : 0);
    }
  
    function setInitialPageStyles() {
      console.log("Setting initial page styles...");
      pages.forEach((page, index) => {
        gsap.set(page, {
          rotationY: 0,
          transformOrigin: "left center",
          zIndex: totalPages - index, // Halaman terakhir di bawah
        });
        console.log(`Page ${page.dataset.index} z-index: ${totalPages - index}`);
      });
      
      // Set cover back initial position
      gsap.set(coverBack, {
        rotationY: 180,
        transformOrigin: "left center",
        zIndex: 0,
      });
      console.log("Cover back initial position set");
    }
  
    function showNavigationAndAudio() {
      console.log("Showing navigation and audio popup");
      navigation.style.display = "flex";
      audioPopup.style.display = "flex";
    }
  
    function hideNavigationAndAudio() {
      console.log("Hiding navigation and audio popup");
      navigation.style.display = "none";
      audioPopup.style.display = "none";
    }
  
    function setSongTitle() {
      const audioSrc = audio.querySelector("source").src;
      const filename = decodeURIComponent(
        audioSrc.split("/").pop().replace(".mp3", "").replace(/[-_]/g, " ")
      );
      songTitle.textContent = filename;
      console.log("Song title set:", filename);
    }
  
    function playAudio() {
      audio.play().catch((err) => console.warn("Autoplay blocked:", err));
    }
  
    function updateDebugInfo() {
      console.log("=== STATUS DEBUG ===");
      console.log("Current Page:", currentPage);
      console.log("Total Pages:", totalPages);
      console.log("Is Flipping:", isFlipping);
      console.log("Navigation visible:", navigation.style.display !== "none");
      console.log("Audio popup visible:", audioPopup.style.display !== "none");
    }
  
    // ====== Event Handlers ======
    playPauseBtn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play();
        playPauseBtn.textContent = "⏸";
        console.log("Audio playing");
      } else {
        audio.pause();
        playPauseBtn.textContent = "▶️";
        console.log("Audio paused");
      }
    });
  
    openBtn.addEventListener("click", () => {
      if (isFlipping) {
        console.log("Already flipping, ignoring click");
        return;
      }
      
      console.log("=== OPENING BOOK ===");
      isFlipping = true;
      
      showNavigationAndAudio();
      setSongTitle();
      flipCover(true);
      currentPage = 0; // Setelah cover depan = halaman 1
      playAudio();
      
      setTimeout(() => {
        isFlipping = false;
        updateDebugInfo();
      }, 1200);
    });
  
    nextBtn.addEventListener("click", () => {
      if (isFlipping) {
        console.log("Already flipping, ignoring next click");
        return;
      }
      
      console.log("=== NEXT BUTTON CLICKED ===");
      updateDebugInfo();
      
      // Jika masih di cover depan
      if (currentPage === -1) {
        console.log("Opening cover front");
        isFlipping = true;
        flipCover(true);
        currentPage = 0;
        setTimeout(() => {
          isFlipping = false;
          updateDebugInfo();
        }, 1200);
        return;
      }
      
      // Jika sudah mencapai halaman terakhir (halaman 4)
      if (currentPage >= totalPages) {
        console.log("Already at last page (page 4), cannot go next");
        return;
      }
      
      isFlipping = true;
      
      // Flip halaman saat ini
      if (currentPage < totalPages) {
        const pageIndex = currentPage; // currentPage 0 = halaman 1 (index 0)
        const page = pages[pageIndex];
        
        console.log(`Flipping page ${pageIndex + 1} (data-index: ${page.dataset.index})`);
        
        gsap.to(page, {
          rotationY: -180,
          duration: 1,
          ease: "power2.inOut",
          transformOrigin: "left center",
          onStart: () => {
            page.style.zIndex = ++zIndex;
            console.log(`Page ${pageIndex + 1} z-index: ${zIndex}`);
          },
          onComplete: () => {
            currentPage++;
            console.log(`Moved to page: ${currentPage}`);
            
            // Jika sudah mencapai halaman terakhir
            if (currentPage === totalPages) {
              console.log("Reached last page (page 4) - no more next allowed");
            }
            
            isFlipping = false;
            updateDebugInfo();
          },
        });
      }
    });
  
    prevBtn.addEventListener("click", () => {
      if (isFlipping) {
        console.log("Already flipping, ignoring prev click");
        return;
      }
      
      console.log("=== PREV BUTTON CLICKED ===");
      updateDebugInfo();
      
      // Jika di halaman 1, kembali ke cover depan
      if (currentPage === 0) {
        console.log("Closing cover front");
        isFlipping = true;
        flipCover(false);
        currentPage = -1;
        hideNavigationAndAudio();
        setTimeout(() => {
          isFlipping = false;
          updateDebugInfo();
        }, 1200);
        return;
      }
      
      // Jika di halaman 2-4, kembali ke halaman sebelumnya
      if (currentPage > 0) {
        isFlipping = true;
        currentPage--;
        const pageIndex = currentPage;
        const page = pages[pageIndex];
        
        console.log(`Flipping back page ${pageIndex + 1} (data-index: ${page.dataset.index})`);
        
        gsap.to(page, {
          rotationY: 0,
          duration: 1,
          ease: "power2.inOut",
          transformOrigin: "left center",
          onStart: () => {
            page.style.zIndex = ++zIndex;
            console.log(`Page ${pageIndex + 1} z-index: ${zIndex}`);
          },
          onComplete: () => {
            isFlipping = false;
            updateDebugInfo();
          },
        });
      }
    });
  
    // ====== Draggable Audio Player ======
    let isDragging = false;
    let offset = { x: 0, y: 0 };
  
    audioPopup.addEventListener("mousedown", (e) => {
      isDragging = true;
      offset.x = e.clientX - audioPopup.offsetLeft;
      offset.y = e.clientY - audioPopup.offsetTop;
      audioPopup.style.cursor = "grabbing";
    });
  
    document.addEventListener("mousemove", (e) => {
      if (isDragging) {
        audioPopup.style.left = `${e.clientX - offset.x}px`;
        audioPopup.style.top = `${e.clientY - offset.y}px`;
      }
    });
  
    document.addEventListener("mouseup", () => {
      isDragging = false;
      audioPopup.style.cursor = "grab";
    });
  
    // ====== INIT ======
    console.log("=== INITIALIZATION ===");
    setInitialPageStyles();
    hideNavigationAndAudio(); // Hide popup audio dan navigasi saat pertama load
    updateDebugInfo();
    console.log("=== INIT COMPLETE ===");
  });