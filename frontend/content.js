// 🧠 SAVE FEEDBACK FOR MLP LEARNING
function saveFeedback(text, type) {
    let data = JSON.parse(localStorage.getItem("mlp_feedback") || "[]");

    data.push({
        text: text,
        type: type,
        time: Date.now()
    });

    localStorage.setItem("mlp_feedback", JSON.stringify(data));

    console.log("🧠 Feedback saved:", type, text);
}

// 🔥 ENABLE KEYBOARD FOCUS
document.body.setAttribute("tabindex", "0");

setTimeout(() => {
    document.body.focus();
    console.log("✅ Body focused for keyboard");
}, 500);




function logUserInput(text) {
    let logs = JSON.parse(localStorage.getItem("mlp_logs") || "[]");

    logs.push({
        text: text,
        timestamp: Date.now()
    });

    localStorage.setItem("mlp_logs", JSON.stringify(logs));

    console.log("📊 Logged Input:", text);
}

// 🔥 LOAD FACE API (ONLY ONCE)
const faceScript = document.createElement("script");
faceScript.src = chrome.runtime.getURL("face-api.min.js");

faceScript.onload = () => {
    console.log("✅ face-api loaded");

    // 🔥 FORCE GLOBAL ACCESS
    if (typeof faceapi !== "undefined") {
        window.faceapi = faceapi;
        console.log("✅ faceapi attached to window");
    }
};

document.head.appendChild(faceScript);


// 🔥 WAIT UNTIL faceapi IS READY
function waitForFaceApi() {
    return new Promise(resolve => {
        const check = () => {
            if (window.faceapi) {
                console.log("✅ faceapi ready");
                resolve();
            } else {
                setTimeout(check, 200);
            }
        };
        check();
    });
}


// 🔥 LOAD MODELS
async function loadModels() {

    await waitForFaceApi(); // VERY IMPORTANT

    const MODEL_URL = chrome.runtime.getURL("models");

    console.log("📦 Loading models from:", MODEL_URL);

    await window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
    await window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);

    console.log("✅ Models loaded");
}


// 🔥 CAMERA + DETECTION
async function startRealCamera(taskText) {

    console.log("🚀 Camera function started");

    const content = document.querySelector(".popup-content");

    content.innerHTML = `
        <h3 style="color:white;">🎥 Detecting emotion...</h3>
        <video id="video" autoplay playsinline style="width:100%; border-radius:10px;"></video>
    `;

    const video = document.getElementById("video");

    try {
        console.log("📷 Requesting camera...");

        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;

        console.log("✅ Camera stream set");

        await new Promise(resolve => {
            video.onloadedmetadata = () => {
                console.log("🎥 Video ready");
                resolve();
            };
        });

        await loadModels();

        let detectedEmotion = null;

        for (let i = 0; i < 5; i++) {

            console.log(`🔍 Attempt ${i + 1}`);

            const result = await window.faceapi
                .detectSingleFace(video, new window.faceapi.TinyFaceDetectorOptions())
                .withFaceExpressions();

            if (result) {
                console.log("✅ Face detected");

                const expressions = result.expressions;

                detectedEmotion = Object.keys(expressions)
                    .reduce((a, b) => expressions[a] > expressions[b] ? a : b);

                console.log("🎯 Emotion:", detectedEmotion);
                break;
            }

            await new Promise(r => setTimeout(r, 500));
        }

        // stop camera
        stream.getTracks().forEach(track => track.stop());

        if (!detectedEmotion) {
            alert("No face detected. Try better lighting.");
            return;
        }

        const finalMood = taskText + " " + detectedEmotion;

        console.log("🎶 Final Mood:", finalMood);

        currentQuery = analyzeMood(finalMood);

        fetchSongs(currentQuery, finalMood);

    } catch (err) {
        console.error("🔥 ERROR:", err);
        alert("Camera error: " + err.message);
    }
}

// 🧠 AI Mood Analyzer
function analyzeMood(text) {

    // 🔥 TRY MLP FIRST
    if (window.runMLP) {
        const mlpResult = window.runMLP(text);

        if (mlpResult) {
            console.log("✅ MLP USED:", mlpResult);
            return mlpResult;
        }
    }

    // 🔥 FALLBACK (YOUR ORIGINAL LOGIC)
    text = text.toLowerCase();
    let keywords = [];

    if (text.includes("sad") || text.includes("heartbroken") || text.includes("lonely"))
        keywords.push("sad", "emotional", "slow");

    if (text.includes("happy") || text.includes("excited") || text.includes("fun"))
        keywords.push("happy", "party", "upbeat");

    if (text.includes("gym") || text.includes("workout") || text.includes("motivation"))
        keywords.push("workout", "high energy", "rap");

    if (text.includes("love") || text.includes("romantic"))
        keywords.push("romantic", "soft");

    if (text.includes("chill") || text.includes("late night") || text.includes("overthinking"))
        keywords.push("lofi", "chill");

    if (keywords.length === 0) keywords.push(text);

    return keywords.join(" ");
}

// 🌍 GLOBAL STATE
let currentQuery = "";
let mode = "list";

// 🧠 SEND FEEDBACK
function sendFeedback(type, artist) {
    if (!artist) return;

    fetch("http://localhost:3000/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, artist })
    }).catch(err => console.error(err));
}

// 🎧 BUTTON
const button = document.createElement("button");
button.innerText = "🎧 Mood";
button.id = "moodify-btn";

// 📦 POPUP
const popup = document.createElement("div");
popup.id = "moodify-popup";

popup.innerHTML = `
<div class="popup-content">
    <span id="close-popup">&times;</span>
    <h3>How are you feeling?</h3>

    <input type="text" id="mood-input" placeholder="Type your mood..." />

    <div class="button-row">
    <button id="submit-mood" class="primary-btn">Find</button>
    <button id="bumblify-btn" class="secondary-btn">🔥 Bumblify</button>
    <button id="camera-task-btn" class="secondary-btn">🎥 Camera</button>
    </div>
</div>
`;

document.body.appendChild(button);
document.body.appendChild(popup);

// SHOW POPUP
button.onclick = () => popup.style.display = "flex";

// 🔥 FETCH SONGS
function fetchSongs(query, moodText) {
    const content = document.querySelector(".popup-content");

    content.innerHTML = `<h3 style="color:white;">Loading...</h3>`;

    Promise.all([
        fetch(`http://localhost:3000/search?q=${encodeURIComponent(query)}`)
            .then(r => {
                console.log("🔥 Search status:", r.status);
                return r.json();
            }),
        fetch("http://localhost:3000/data")
            .then(r => {
                console.log("🔥 Data status:", r.status);
                return r.json();
            })
    ])
    .then(([songs, userData]) => {

        console.log("🔥 SONGS RECEIVED:", songs);

        if (!songs || songs.length === 0) {
            content.innerHTML = `<h3>No songs found 😢</h3>`;
            return;
        }

        // 🔥 BUMBLIFY MODE
        if (mode === "bumblify") {

            const song = songs[Math.floor(Math.random() * songs.length)];
            console.log("🎯 SELECTED SONG:", song);
            console.log("🎵 PREVIEW:", song.preview_url);
            console.log("🎵 PREVIEW VALUE:", song.preview_url);
            console.log("🎵 TYPE:", typeof song.preview_url);

            const track = song.name;
            const artist = song.artists[0]?.name || "Unknown";
            const image = song.album.images[0]?.url || "";

            const liked = userData.likedArtists.includes(artist);

            content.innerHTML = `
                <span id="close-popup">&times;</span>
                <h3>🔥 Bumblify</h3>

                <div class="bumble-card" data-artist="${artist}">
                    <img src="${image}" />
                    <div class="song-title">${track}</div>
                    <div class="song-artist">${artist}</div>

                    <div style="margin-top:15px; font-size:24px;">
                        <span id="dislike-btn">👎</span>
                        <span id="like-btn">${liked ? "❤️" : "🤍"}</span>
                    </div>
                </div>
            `;
            return;
        }

        // 🔥 LIST MODE
        let html = `<h3>Results for "${moodText}"</h3>`;

            // 🔥 SAFETY CHECK (VERY IMPORTANT)
            if (!Array.isArray(songs)) {
                console.error("❌ Invalid songs response:", songs);
                content.innerHTML = `<h3>Server error ❌</h3>`;
                return;
            }

            // 🔥 NORMAL FLOW
            songs.forEach(song => {
                const track = song.name;
                const artist = song.artists[0]?.name || "Unknown";
                const image = song.album.images[0]?.url || "";
                const liked = userData.likedArtists.includes(artist);

                html += `
                    <div class="song-card" data-query="track:${track} artist:${artist}" data-artist="${artist}">
                        <img src="${image}" />
                        <div class="song-info">
                            <div class="song-title">${track}</div>
                            <div class="song-artist">${artist}</div>
                        </div>
                        <div class="like-btn">${liked ? "❤️" : "🤍"}</div>
                    </div>
                `;
            });

        html += `
            <div class="action-bar">
                <button id="continue-btn">Continue 🔁</button>
                <button id="shuffle-btn">Shuffle 🔀</button>
            </div>
        `;

        content.innerHTML = html;
    })
    .catch(err => {
        console.error("🔥 FULL ERROR:", err);
        content.innerHTML = `<h3>Error loading songs ❌</h3>`;
    });
}

// 🚀 FIND SONGS
document.addEventListener("click", e => {
    if (e.target.id === "submit-mood") {
        const mood = document.getElementById("mood-input").value.trim();
        logUserInput(mood);
        if (!mood) return alert("Enter a mood!");

        currentQuery = analyzeMood(mood);
        mode = "list";
        fetchSongs(currentQuery, mood);
    }
});

// 🔥 UNIFIED CLICK SYSTEM (CLEAN + MLP ENABLED)
document.addEventListener("click", (e) => {

    // 🔥 BUMBLIFY START
    if (e.target.id === "bumblify-btn") {
        

        setTimeout(() => {
            document.body.focus();
            console.log("🎯 Focus set after bumblify open");
        }, 300);
        const mood = document.getElementById("mood-input").value.trim();
        if (!mood) return alert("Enter a mood!");

        logUserInput(mood); // 📊 log input (MLP dataset)

        currentQuery = analyzeMood(mood);
        mode = "bumblify";
        fetchSongs(currentQuery, mood);
        return;
    }

    // 🎧 OPEN SONG
    const songCard = e.target.closest(".song-card");
    if (songCard && !e.target.classList.contains("like-btn")) {
        window.open(`https://open.spotify.com/search/${songCard.dataset.query}`);
        return;
    }

    // ❤️ LIKE LIST MODE
    if (e.target.classList.contains("like-btn")) {
        const card = e.target.closest(".song-card");
        const artist = card.dataset.artist;

        const liked = e.target.innerText === "❤️";
        e.target.innerText = liked ? "🤍" : "❤️";

        sendFeedback(liked ? "unlike" : "like", artist);
        saveFeedback(currentQuery, liked ? "unlike" : "like"); // 🧠 learning
        return;
    }

    // 🔥 BUMBLIFY ACTIONS
    const bumbleCard = document.querySelector(".bumble-card");
    if (bumbleCard) {
        const artist = bumbleCard.dataset.artist;

        if (e.target.id === "like-btn") {
            sendFeedback("like", artist);
            saveFeedback(currentQuery, "like"); // 🧠 learning
            fetchSongs(currentQuery, currentQuery);
            return;
        }

        if (e.target.id === "dislike-btn") {
            sendFeedback("dislike", artist);
            saveFeedback(currentQuery, "dislike"); // 🧠 learning
            fetchSongs(currentQuery, currentQuery);
            return;
        }
    }

    // 🔁 CONTINUE
    if (e.target.id === "continue-btn") {
        fetchSongs(currentQuery, currentQuery);
        return;
    }

    // 🔀 SHUFFLE
    if (e.target.id === "shuffle-btn") {
        fetchSongs(currentQuery + " " + Math.random(), "shuffle");
        return;
    }

    // ❌ CLOSE POPUP
    if (e.target.id === "close-popup") {
        popup.style.display = "none";
        return;
    }

    // 🎥 CAMERA + TASK
    if (e.target.id === "camera-task-btn") {
        const task = document.getElementById("mood-input").value.trim();

        if (!task) {
            alert("Enter what you are doing (study, gym, etc)");
            return;
        }

        startRealCamera(task);
        return;
    }
});


// ❌ ESC CLOSE
document.addEventListener("keydown", e => {
    if (e.key === "Escape") popup.style.display = "none";
});


// ⌨️ KEYBOARD SWIPE SYSTEM
// ⌨️ KEYBOARD SWIPE SYSTEM (FIXED + DEBUG)
document.addEventListener("keydown", (e) => {

    console.log("⌨️ KEY:", e.key); // 🔥 DEBUG

    if (mode !== "bumblify") {
        console.log("❌ Not in bumblify");
        return;
    }

    const card = document.querySelector(".bumble-card");
    console.log("CARD:", card);

    if (!card) return;

    const artist = card.dataset.artist;

    if (card.classList.contains("swiping")) return;

    // 👉 RIGHT = LIKE
    if (e.key === "ArrowRight") {
        console.log("👉 LIKE TRIGGERED");

        card.classList.add("swiping", "swipe-right");

        sendFeedback("like", artist);
        saveFeedback(currentQuery, "like");

        setTimeout(() => {
            fetchSongs(currentQuery, currentQuery);
        }, 300);
    }

    // 👉 LEFT = DISLIKE
    if (e.key === "ArrowLeft") {
        console.log("👈 DISLIKE TRIGGERED");

        card.classList.add("swiping", "swipe-left");

        sendFeedback("dislike", artist);
        saveFeedback(currentQuery, "dislike");

        setTimeout(() => {
            fetchSongs(currentQuery, currentQuery);
        }, 300);
    }
});