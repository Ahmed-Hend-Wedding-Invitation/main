document.addEventListener("DOMContentLoaded", function () {
  const cover = document.getElementById("cover");
  const invitation = document.getElementById("invitation");
  const openButton = document.getElementById("openInvitation");

  const weddingMusic = document.getElementById("weddingMusic");
  const musicButton = document.getElementById("musicButton");
  const musicIcon = document.getElementById("musicIcon");

  /*
     Ahmed & Hend — Friday 18 December 2026, 7:00 PM Egypt local time
     (EET, UTC+02:00 in December).
  */
  const weddingDate = new Date("2026-12-18T19:00:00+02:00");

  /* =========================
     Reset to first page
  ========================= */

function resetToCover() {
  if (cover) {
    cover.style.display = "";
    cover.classList.remove("hidden");
  }

  if (invitation) {
    invitation.classList.add("hidden");
  }

  if (weddingMusic) {
    weddingMusic.pause();

    try {
      weddingMusic.currentTime = 0;
    } catch (error) {
      console.log("Music is not loaded yet.");
    }
  }

  if (musicIcon) {
    musicIcon.textContent = "▶";
  }

  if (musicButton) {
    musicButton.classList.remove("music-playing");
    musicButton.setAttribute(
      "aria-label",
      "Play wedding music"
    );
  }

  requestAnimationFrame(function () {
    window.scrollTo(0, 0);
  });
}

  /*
    بيرجّع شاشة البداية عند فتح الموقع،
    وكمان عند الرجوع إليه من WhatsApp أو الخريطة.
  */
  window.addEventListener("pageshow", resetToCover);

  /* =========================
     Music
  ========================= */

  if (weddingMusic) {
    weddingMusic.volume = 0.4;
  }

  async function playWeddingMusic() {
    if (!weddingMusic) {
      return;
    }

    try {
      await weddingMusic.play();
    } catch (error) {
      console.error("Music couldn't play:", error);
      console.error("Music URL:", weddingMusic.currentSrc);

      if (musicIcon) {
        musicIcon.textContent = "▶";
      }
    }
  }

  function pauseWeddingMusic() {
    if (!weddingMusic) {
      return;
    }

    weddingMusic.pause();
  }

  if (musicButton && weddingMusic) {
    musicButton.addEventListener("click", async function (event) {
      event.preventDefault();
      event.stopPropagation();

      if (weddingMusic.paused) {
        await playWeddingMusic();
      } else {
        pauseWeddingMusic();
      }
    });

    weddingMusic.addEventListener("playing", function () {
      musicIcon.textContent = "❚❚";
      musicButton.classList.add("music-playing");

      musicButton.setAttribute(
        "aria-label",
        "Pause wedding music"
      );
    });

    weddingMusic.addEventListener("pause", function () {
      musicIcon.textContent = "▶";
      musicButton.classList.remove("music-playing");

      musicButton.setAttribute(
        "aria-label",
        "Play wedding music"
      );
    });

    weddingMusic.addEventListener("waiting", function () {
      musicIcon.textContent = "…";
    });

    weddingMusic.addEventListener("error", function () {
      musicIcon.textContent = "!";
      console.error("Audio loading error:", weddingMusic.error);
      console.error("Audio URL:", weddingMusic.currentSrc);
    });
  }

  /* =========================
     Open invitation
  ========================= */

  if (openButton && cover && invitation) {
    openButton.addEventListener("click", async function () {
    cover.classList.add("hidden");
    cover.style.display = "none";

    invitation.classList.remove("hidden");

    document
      .querySelectorAll(".reveal-on-scroll")
      .forEach(function (section) {
        section.classList.add("visible");
      });

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto"
    });

    await playWeddingMusic();
  });
  }

  /* =========================
     Countdown
  ========================= */

  function updateCountdown() {
    const difference = weddingDate.getTime() - Date.now();

    const daysElement = document.getElementById("days");
    const hoursElement = document.getElementById("hours");
    const minutesElement = document.getElementById("minutes");
    const secondsElement = document.getElementById("seconds");

    if (
      !daysElement ||
      !hoursElement ||
      !minutesElement ||
      !secondsElement
    ) {
      return;
    }

    if (difference <= 0) {
      daysElement.textContent = "00";
      hoursElement.textContent = "00";
      minutesElement.textContent = "00";
      secondsElement.textContent = "00";
      return;
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor(
      (difference / 3600000) % 24
    );
    const minutes = Math.floor(
      (difference / 60000) % 60
    );
    const seconds = Math.floor(
      (difference / 1000) % 60
    );

    daysElement.textContent = String(days).padStart(2, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =========================
     RSVP
  ========================= */

  /*
     RSVP endpoint — Ahmed & Hend.

     IMPORTANT: this invitation must NOT submit to any endpoint that belongs
     to another couple. Deeb & Farah's Google Apps Script URL has been
     removed deliberately and must never be restored here.

     Ahmed & Hend need their OWN Google Apps Script web app (bound to their
     own Google Sheet). Once it is deployed, paste its /exec URL below and
     RSVP submissions will start being saved. While this is empty, the form
     stays fully usable but sends nothing anywhere.
  */
  const googleScriptUrl = "https://script.google.com/macros/s/AKfycbwuNAf1SWzacnBkBguh7hFQjaPcggrJun2dKwaFcJLvYCPEZq6pZYVX1ROr_J0ATXo8/exec";

  /*
     Email RSVPs (FormSubmit — free, no account needed).
     Put the email address that should receive the RSVPs below.
     The very first RSVP sends an activation email to that address:
     open it and press "Activate Form" once. After that, every RSVP
     arrives in that inbox as an email with the guest's name and message.
  */
  /*
     FormSubmit is not reachable from Egyptian connections, so it is switched
     off: RSVPs go to the Google Sheet above (which emails Hend and Ahmed).
  */
  const rsvpEmail = "";

  /* A copy of every RSVP also goes to this address. */
  const rsvpCc = "Ahmedsalman.medical@gmail.com";

  const rsvpForm = document.getElementById("rsvpForm");
  const rsvpStatus = document.getElementById("rsvpStatus");

  function showRsvpStatus(text, kind, detail) {
    if (!rsvpStatus) {
      return;
    }

    rsvpStatus.textContent = text;
    rsvpStatus.className = "rsvp-status" + (kind ? " " + kind : "");

    if (detail) {
      const small = document.createElement("small");
      small.className = "rsvp-detail";
      small.textContent = detail;
      rsvpStatus.appendChild(small);
    }
  }

  if (rsvpForm) {
    const submitButton = rsvpForm.querySelector(
      'button[type="submit"]'
    );

    rsvpForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const name = document
        .getElementById("guestName")
        .value
        .trim();

      const message = document
        .getElementById("guestMessage")
        .value
        .trim();

      const honey = rsvpForm.querySelector('input[name="_honey"]');

      if (honey && honey.value) {
        rsvpForm.reset();
        return;
      }

      if (!name) {
        showRsvpStatus("Please write your name.", "error");
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
      showRsvpStatus("", "");

      try {
        if (rsvpEmail) {
          const fields = {
            Name: name,
            Message: message || "(no message)",
            _subject: "New RSVP for Ahmed & Hend — " + name,
            _cc: rsvpCc,
            _template: "table",
            _captcha: "false"
          };

          let response = null;

          try {
            response = await fetch(
              "https://formsubmit.co/ajax/" + encodeURIComponent(rsvpEmail),
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Accept: "application/json"
                },
                body: JSON.stringify(fields)
              }
            );
          } catch (networkError) {
            /*
              The browser could not read FormSubmit's reply (cross-site
              permissions or a blocked request). Send it again as a plain
              form post, which does not need to read the reply.
            */
            console.warn("FormSubmit AJAX failed, using form post", networkError);
            await fetch(
              "https://formsubmit.co/" + encodeURIComponent(rsvpEmail),
              {
                method: "POST",
                mode: "no-cors",
                body: new URLSearchParams(fields)
              }
            );
          }

          if (response) {
            const raw = await response.text();
            let result = {};

            try {
              result = JSON.parse(raw);
            } catch (parseError) {
              result = { success: "false", message: raw.slice(0, 160) };
            }

            console.log("FormSubmit reply", response.status, result);

            if (!response.ok || String(result.success) === "false") {
              const reason = String(result.message || "");

              if (/activat/i.test(reason)) {
                showRsvpStatus(
                  "Almost ready: the RSVP form needs a one-time activation. " +
                  "An activation email has been sent to Hend — once it's confirmed, please send your RSVP again.",
                  "error"
                );
                return;
              }

              throw new Error(
                "FormSubmit " + response.status + ": " + (reason || "no message")
              );
            }
          }
        } else if (googleScriptUrl) {
          await fetch(googleScriptUrl, {
            method: "POST",
            mode: "no-cors",
            headers: {
              "Content-Type": "text/plain"
            },
            body: JSON.stringify({
              name: name,
              message: message
            })
          });
        } else {
          throw new Error("No RSVP destination is set yet: rsvpEmail is empty.");
        }

        showRsvpStatus(
          "Thank you, " + name + "! Your RSVP has been sent ❤️",
          "ok"
        );

        rsvpForm.reset();
      } catch (error) {
        console.error(error);
        showRsvpStatus(
          "Sorry, it didn't send. Please check your connection and try again.",
          "error",
          "Details: " + (error && error.message ? error.message : String(error))
        );
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Confirm Attendance";
      }
    });
  }
});
